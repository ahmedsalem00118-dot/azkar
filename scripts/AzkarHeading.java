package com.azkar.app;

import android.content.Context;
import android.hardware.GeomagneticField;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.SystemClock;
import android.view.Surface;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "AzkarHeading")
public class AzkarHeading extends Plugin implements SensorEventListener {
    private SensorManager manager;
    private Sensor rotationVector;
    private float declination;
    private boolean enabled;
    private boolean listening;
    private long lastSample = -1000;
    private final float[] matrix = new float[9];
    private final float[] screenMatrix = new float[9];
    private final float[] angles = new float[3];

    private static boolean isFinite(double value) {
        return !Double.isNaN(value) && !Double.isInfinite(value);
    }

    @PluginMethod
    public void start(PluginCall call) {
        Double latitude = call.getDouble("lat"), longitude = call.getDouble("lng");
        Double altitude = call.getDouble("altitude", 0.0);
        if (latitude == null || longitude == null || !isFinite(latitude) ||
                !isFinite(longitude) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
            call.reject("A valid location is required");
            return;
        }
        getActivity().runOnUiThread(() -> {
            declination = new GeomagneticField(latitude.floatValue(), longitude.floatValue(),
                altitude != null && isFinite(altitude) ? altitude.floatValue() : 0,
                System.currentTimeMillis()).getDeclination();
            enabled = true;
            beginListening();
            JSObject result = new JSObject();
            result.put("available", listening);
            call.resolve(result);
        });
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            enabled = false;
            endListening();
            call.resolve();
        });
    }

    private void beginListening() {
        if (listening) return;
        manager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        rotationVector = manager == null ? null : manager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        listening = rotationVector != null && manager.registerListener(this, rotationVector, SensorManager.SENSOR_DELAY_UI);
    }

    private void endListening() {
        if (manager != null && listening) manager.unregisterListener(this);
        listening = false;
        lastSample = -1000;
    }

    @Override protected void handleOnResume() { if (enabled) beginListening(); }
    @Override protected void handleOnPause() { endListening(); }
    @Override protected void handleOnDestroy() { enabled = false; endListening(); }
    @Override public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    @Override public void onSensorChanged(SensorEvent event) {
        if (!listening) return;
        long now = SystemClock.elapsedRealtime();
        if (now - lastSample < 80) return;
        lastSample = now;
        if (event.values.length < 3 || event.accuracy < SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM) {
            notifyListeners("heading", new JSObject());
            return;
        }
        SensorManager.getRotationMatrixFromVector(matrix, event.values);
        @SuppressWarnings("deprecation")
        int rotation = getActivity().getWindowManager().getDefaultDisplay().getRotation();
        int x = SensorManager.AXIS_X, y = SensorManager.AXIS_Y;
        if (rotation == Surface.ROTATION_90) { x = SensorManager.AXIS_Y; y = SensorManager.AXIS_MINUS_X; }
        else if (rotation == Surface.ROTATION_180) { x = SensorManager.AXIS_MINUS_X; y = SensorManager.AXIS_MINUS_Y; }
        else if (rotation == Surface.ROTATION_270) { x = SensorManager.AXIS_MINUS_Y; y = SensorManager.AXIS_X; }
        if (!SensorManager.remapCoordinateSystem(matrix, x, y, screenMatrix) || screenMatrix[8] < 0.7f) {
            notifyListeners("heading", new JSObject());
            return;
        }
        SensorManager.getOrientation(screenMatrix, angles);
        double trueHeading = (Math.toDegrees(angles[0]) + declination + 360) % 360;
        if (!isFinite(trueHeading)) {
            notifyListeners("heading", new JSObject());
            return;
        }
        JSObject data = new JSObject();
        data.put("heading", trueHeading);
        if (event.values.length > 4 && isFinite(event.values[4]) && event.values[4] >= 0) {
            data.put("accuracy", Math.toDegrees(event.values[4]));
        }
        notifyListeners("heading", data);
    }
}
