// Adds the background-service permissions, the service itself and the app icon to the generated Android project.
const fs = require('fs');
const path = require('path');
const f = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(f, 'utf8');
m = m.replace('<uses-permission android:name="android.permission.INTERNET" />',
`<uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_CONNECTED_DEVICE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />`);
m = m.replace('</application>',
`    <receiver android:name="io.capawesome.capacitorjs.plugins.foregroundservice.NotificationActionBroadcastReceiver" />
        <service android:name="io.capawesome.capacitorjs.plugins.foregroundservice.AndroidForegroundService" android:foregroundServiceType="connectedDevice" />
    </application>`);
m = m.replace('<application', `<queries>
        <intent>
            <action android:name="android.intent.action.MAIN" />
            <category android:name="android.intent.category.LAUNCHER" />
        </intent>
    </queries>

    <application`);
if (!m.includes('FOREGROUND_SERVICE_CONNECTED_DEVICE') || !m.includes('AndroidForegroundService')) throw new Error('manifest patch failed');
fs.writeFileSync(f, m);
const res = 'android/app/src/main/res';
fs.rmSync(path.join(res, 'mipmap-anydpi-v26'), { recursive: true, force: true });
for (const d of fs.readdirSync(res).filter(d => d.startsWith('mipmap-'))) {
  for (const n of ['ic_launcher.png', 'ic_launcher_round.png']) fs.copyFileSync('icon-192.png', path.join(res, d, n));
  fs.rmSync(path.join(res, d, 'ic_launcher_foreground.png'), { force: true });
}
// app shortcuts plugin (lists and opens installed apps)
const jdir = 'android/app/src/main/java/br/com/painelsaveiro';
fs.mkdirSync(jdir, { recursive: true });
fs.copyFileSync('AppsPlugin.java', path.join(jdir, 'AppsPlugin.java'));
fs.copyFileSync('MainActivity.java', path.join(jdir, 'MainActivity.java'));
// fixed signing key + growing version number, so each new APK installs over the previous one
const g = 'android/app/build.gradle';
let gr = fs.readFileSync(g, 'utf8');
const n = parseInt(process.env.BUILD_NUM || '1', 10) || 1;
gr = gr.replace('versionCode 1', 'versionCode ' + n).replace('versionName "1.0"', 'versionName "1.' + n + '"');
gr = gr.replace('    buildTypes {', `    signingConfigs {
        debug {
            storeFile file('../../debug.keystore')
            storePassword 'android'
            keyAlias 'androiddebugkey'
            keyPassword 'android'
        }
    }
    buildTypes {`);
if (!gr.includes("debug.keystore") || !gr.includes('versionCode ' + n)) throw new Error('gradle patch failed');
fs.writeFileSync(g, gr);
console.log('Android project patched');
