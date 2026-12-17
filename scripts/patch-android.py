import os, re
from PIL import Image

root = 'android'
gradle = os.path.join(root, 'app', 'build.gradle')
s = open(gradle).read()

run = os.environ.get('GITHUB_RUN_NUMBER', '1')
s = re.sub(r'versionCode \d+', 'versionCode ' + run, s)
s = re.sub(r'versionName "[^"]*"', 'versionName "1.0.' + run + '"', s)
s += '''
android {
    signingConfigs {
        release {
            storeFile file(System.getenv("KS_PATH") ?: "release.keystore")
            storePassword System.getenv("KS_PASS")
            keyAlias "azkar"
            keyPassword System.getenv("KS_PASS")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
'''
open(gradle, 'w').write(s)

# Launcher icons from the app icon (legacy PNG icons, remove adaptive xml so they are used)
res = os.path.join(root, 'app', 'src', 'main', 'res')
sizes = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
for d, px in sizes.items():
    folder = os.path.join(res, 'mipmap-' + d)
    for name in ('ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png'):
        Image.open('public/pwa-512x512.png').convert('RGBA').resize((px, px), Image.LANCZOS).save(os.path.join(folder, name))
any26 = os.path.join(res, 'mipmap-anydpi-v26')
if os.path.isdir(any26):
    for f in os.listdir(any26):
        os.remove(os.path.join(any26, f))
print('patched')

# Capacitor recreates android/ on CI. Install the Azkar native bridges.
from pathlib import Path
import shutil

native = Path(root) / 'app/src/main/java/com/azkar/app'
shutil.copyfile('scripts/AzkarUpdater.java', native / 'AzkarUpdater.java')
shutil.copyfile('scripts/AzkarHeading.java', native / 'AzkarHeading.java')
activity = native / 'MainActivity.java'
source = activity.read_text()
original = 'public class MainActivity extends BridgeActivity {}'
if source.count(original) != 1:
    raise RuntimeError('Unexpected Capacitor activity template')
activity.write_text(source.replace(original, '''public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle state) {
        registerPlugin(AzkarUpdater.class);
        registerPlugin(AzkarHeading.class);
        super.onCreate(state);
    }
}'''))
manifest = Path(root) / 'app/src/main/AndroidManifest.xml'
xml = manifest.read_text()
marker = '<uses-permission android:name="android.permission.INTERNET" />'
if xml.count(marker) != 1:
    raise RuntimeError('Unexpected Capacitor manifest template')
permissions = ('REQUEST_INSTALL_PACKAGES', 'ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION')
extra = ''.join(
    f'\n    <uses-permission android:name="android.permission.{permission}" />'
    for permission in permissions
)
manifest.write_text(xml.replace(marker, marker + extra))
