package com.azkar.app;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.HashSet;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.net.ssl.HttpsURLConnection;

@CapacitorPlugin(name = "AzkarUpdater")
public class AzkarUpdater extends Plugin {
    private static final String RELEASE = "https://api.github.com/repos/ahmedsalem00118-dot/azkar/releases/tags/latest";
    private static final String APK = "https://github.com/ahmedsalem00118-dot/azkar/releases/download/latest/Azkar.apk";
    private static final long MAX_APK = 250L * 1024 * 1024;
    private static final Pattern LABEL = Pattern.compile("Azkar Android 1\\.0\\.([1-9][0-9]{0,8})");
    private static final Pattern DIGEST = Pattern.compile("sha256:([0-9a-f]{64})");
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final AtomicBoolean busy = new AtomicBoolean();
    private volatile Release selected;

    static final class Release {
        final int code;
        final String version, digest;
        final long size;
        Release(int code, String digest, long size) {
            this.code = code;
            this.version = "1.0." + code;
            this.digest = digest;
            this.size = size;
        }
    }

    private static HttpsURLConnection open(URL url, String accept) throws IOException {
        if (!url.getProtocol().equals("https") || url.getUserInfo() != null || (url.getPort() != -1 && url.getPort() != 443)) {
            throw new IOException("Invalid update URL");
        }
        HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
        connection.setInstanceFollowRedirects(false);
        connection.setConnectTimeout(12000);
        connection.setReadTimeout(25000);
        connection.setUseCaches(false);
        connection.setRequestProperty("Accept", accept);
        connection.setRequestProperty("User-Agent", "Azkar-Android-Updater");
        return connection;
    }

    private HttpsURLConnection openApk() throws IOException {
        URL url = new URL(APK);
        for (int n = 0; n < 5; n++) {
            String host = url.getHost();
            if (!(host.equals("github.com") || host.equals("release-assets.githubusercontent.com") || host.equals("objects.githubusercontent.com"))) {
                throw new IOException("Unexpected APK host");
            }
            HttpsURLConnection connection = open(url, "application/octet-stream");
            boolean complete = false;
            try {
                int status = connection.getResponseCode();
                if (status == 200) { complete = true; return connection; }
                String next = connection.getHeaderField("Location");
                if (status < 300 || status > 399 || next == null) throw new IOException("APK unavailable");
                url = new URL(url, next);
            } finally {
                if (!complete) connection.disconnect();
            }
        }
        throw new IOException("Too many download redirects");
    }

    static Release parseRelease(String body) throws Exception {
        JSONObject json = new JSONObject(body);
        if (!"latest".equals(json.getString("tag_name")) || json.getBoolean("draft") || json.getBoolean("prerelease")) {
            throw new IOException("Not a public Azkar release");
        }
        JSONArray assets = json.getJSONArray("assets");
        Release result = null;
        for (int i = 0; i < assets.length(); i++) {
            JSONObject asset = assets.getJSONObject(i);
            if (!"Azkar.apk".equals(asset.optString("name"))) continue;
            if (result != null || !APK.equals(asset.optString("browser_download_url")) || !"uploaded".equals(asset.optString("state"))) {
                throw new IOException("Unexpected APK metadata");
            }
            Matcher code = LABEL.matcher(asset.optString("label"));
            Matcher hash = DIGEST.matcher(asset.optString("digest"));
            long size = asset.getLong("size");
            if (!code.matches() || !hash.matches() || size <= 0 || size > MAX_APK) throw new IOException("Invalid APK metadata");
            result = new Release(Integer.parseInt(code.group(1)), hash.group(1), size);
        }
        if (result == null) throw new IOException("No Azkar APK");
        return result;
    }

    private Release fetchRelease() throws Exception {
        HttpsURLConnection conn = open(new URL(RELEASE), "application/vnd.github+json");
        try {
            if (conn.getResponseCode() != 200) throw new IOException("Update check failed");
            try (InputStream in = conn.getInputStream(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                byte[] bytes = new byte[4096];
                for (int n; (n = in.read(bytes)) != -1;) {
                    if (out.size() + n > 256 * 1024) throw new IOException("Release metadata too large");
                    out.write(bytes, 0, n);
                }
                return parseRelease(new String(out.toByteArray(), StandardCharsets.UTF_8));
            }
        } finally {
            conn.disconnect();
        }
    }

    private static long code(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    private int signFlag() {
        return Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
    }

    private Signature[] signers(PackageInfo pkg) {
        return Build.VERSION.SDK_INT >= 28 ? (pkg.signingInfo == null ? null : pkg.signingInfo.getApkContentsSigners()) : pkg.signatures;
    }

    private PackageInfo installed(int flags) throws PackageManager.NameNotFoundException {
        return getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), flags);
    }

    private boolean canInstall() {
        return Build.VERSION.SDK_INT < 26 || getContext().getPackageManager().canRequestPackageInstalls();
    }

    @PluginMethod
    public void info(PluginCall call) {
        try { call.resolve(new JSObject().put("installedVersion", installed(0).versionName)); }
        catch (Exception error) { call.reject("Could not read installed version", "VERSION"); }
    }

    @PluginMethod
    public void check(PluginCall call) {
        if (!busy.compareAndSet(false, true)) { call.reject("Updater busy", "BUSY"); return; }
        selected = null;
        io.execute(() -> {
            try {
                PackageInfo local = installed(0);
                Release remote = fetchRelease();
                boolean available = remote.code > code(local);
                if (available) selected = remote;
                busy.set(false);
                call.resolve(new JSObject().put("installedVersion", local.versionName).put("available", available).put("version", remote.version));
            } catch (Exception error) {
                busy.set(false);
                call.reject("Could not check for an update", "CHECK");
            }
        });
    }

    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT < 26) { call.resolve(); return; }
        getActivity().runOnUiThread(() -> {
            try {
                Intent intent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
                getActivity().startActivity(intent);
                call.resolve();
            } catch (Exception error) { call.reject("Could not open install settings", "PERMISSION_SETTINGS"); }
        });
    }

    @PluginMethod
    public void download(PluginCall call) {
        Release remote = selected;
        if (remote == null) { call.reject("Check for updates before downloading", "CHECK"); return; }
        if (!canInstall()) { call.resolve(new JSObject().put("permissionRequired", true)); return; }
        if (!busy.compareAndSet(false, true)) { call.reject("Updater busy", "BUSY"); return; }
        io.execute(() -> {
            File file = null;
            try {
                file = downloadAndVerify(remote);
                final File apk = file;
                getActivity().runOnUiThread(() -> {
                    try {
                        if (!canInstall()) {
                            apk.delete();
                            busy.set(false);
                            call.resolve(new JSObject().put("permissionRequired", true));
                            return;
                        }
                        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                        Intent install = new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive")
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        getActivity().startActivity(install);
                        busy.set(false);
                        call.resolve(new JSObject().put("permissionRequired", false));
                    } catch (Exception error) {
                        apk.delete();
                        busy.set(false);
                        call.reject("Could not open the Android installer", "INSTALLER");
                    }
                });
            } catch (Exception error) {
                if (file != null) file.delete();
                busy.set(false);
                call.reject("Could not download and verify the update", "DOWNLOAD");
            }
        });
    }

    private File downloadAndVerify(Release release) throws Exception {
        File folder = new File(getContext().getCacheDir(), "azkar-updates");
        if (!folder.isDirectory() && !folder.mkdirs()) throw new IOException("Cannot create update cache");
        File[] old = folder.listFiles();
        if (old != null) for (File f : old) {
            if (f.isFile() && f.getName().startsWith("Azkar-update-") && f.lastModified() < System.currentTimeMillis() - 24L * 60 * 60 * 1000) f.delete();
        }
        File file = File.createTempFile("Azkar-update-", ".apk", folder);
        boolean verified = false;
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long count = 0;
            int progress = -1;
            HttpsURLConnection conn = openApk();
            try (InputStream in = conn.getInputStream(); FileOutputStream out = new FileOutputStream(file)) {
                byte[] bytes = new byte[65536];
                for (int n; (n = in.read(bytes)) != -1;) {
                    count += n;
                    if (count > release.size) throw new IOException("APK larger than expected");
                    digest.update(bytes, 0, n);
                    out.write(bytes, 0, n);
                    int next = (int) (count * 100 / release.size);
                    if (progress != next) {
                        progress = next;
                        JSObject event = new JSObject().put("percent", next);
                        getActivity().runOnUiThread(() -> notifyListeners("progress", event));
                    }
                }
            } finally { conn.disconnect(); }
            byte[] hash = digest.digest();
            byte[] expected = new byte[hash.length];
            for (int i = 0; i < expected.length; i++) expected[i] = (byte) Integer.parseInt(release.digest.substring(i * 2, i * 2 + 2), 16);
            if (count != release.size || !MessageDigest.isEqual(hash, expected)) throw new IOException("APK integrity mismatch");
            PackageInfo local = installed(signFlag());
            PackageInfo archive = getContext().getPackageManager().getPackageArchiveInfo(file.getAbsolutePath(), signFlag());
            if (archive == null || !local.packageName.equals(archive.packageName) || code(archive) != release.code ||
                code(archive) <= code(local) || !release.version.equals(archive.versionName)) throw new IOException("Wrong package or version");
            Signature[] from = signers(local), to = signers(archive);
            if (from == null || to == null || from.length == 0 || !new HashSet<>(Arrays.asList(from)).equals(new HashSet<>(Arrays.asList(to)))) {
                throw new IOException("Signing certificate mismatch");
            }
            verified = true;
            return file;
        } finally {
            if (!verified) file.delete();
        }
    }
}
