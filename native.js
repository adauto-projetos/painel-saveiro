// Native bridge for the Android app (bundled by esbuild into www/native.bundle.js).
import { Capacitor } from '@capacitor/core';
import { BleClient } from '@capacitor-community/bluetooth-le';
import { ForegroundService } from '@capawesome-team/capacitor-android-foreground-service';
window.NativeObd = { isNative: Capacitor.isNativePlatform(), BleClient, ForegroundService };
