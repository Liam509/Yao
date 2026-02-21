import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yao.ht',
  appName: 'Yao',
  webDir: 'www',
  android:{
    webContentsDebuggingEnabled :true
  },
  server: {
    androidScheme: 'https'
  },
  plugins: {
    CapacitorSQLite: {
      androidIsEncrypted: false,
      iosIsEncrypted: false
    },
    StatusBar: {
      overlaysWebView: false,
      style: "DARK",
      backgroundColor: "#000206ff"
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },
    SplashScreen: {
      launchShowDuration: 3000,
      //autoHide: true,
      launchAutoHide: true,
      backgroundColor: '#030303ff',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      spinnerColor: '#030303ff',
      //androidSplashResourceName: 'splash',
      androidSpinnerStyle: "large",
      splashFullScreen: true,
      splashImmersive: true
    }
  }
};

export default config;
