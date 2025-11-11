# TruckBhai - Build APK Guide

## Prerequisites
- Java Development Kit (JDK) 17 or 21 installed
- Android SDK installed (via Android Studio)
- Node.js and npm installed

## Build Steps

### 1. Build the Web Application
```bash
npm run build
```
This creates the production build in the `dist` folder.

### 2. Sync with Android
```bash
npx cap sync android
```
This copies the web assets to the Android project.

### 3. Build the APK

#### Option A: Using Gradle (Command Line)
```bash
cd android
.\gradlew.bat assembleDebug
```

The APK will be generated at:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

#### Option B: Using Android Studio
1. Open the `android` folder in Android Studio
2. Wait for Gradle sync to complete
3. Go to **Build > Build Bundle(s) / APK(s) > Build APK(s)**
4. The APK will be in `android/app/build/outputs/apk/debug/`

### 4. Install on Device

#### Via USB:
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

#### Via File Transfer:
1. Copy `app-debug.apk` to your phone
2. Enable "Install from Unknown Sources" in Settings
3. Open the APK file and install

## Build Release APK (for Production)

### 1. Generate Signing Key
```bash
keytool -genkey -v -keystore truckbhai-release-key.keystore -alias truckbhai -keyalg RSA -keysize 2048 -validity 10000
```

### 2. Create keystore.properties
Create `android/keystore.properties`:
```properties
storePassword=YOUR_STORE_PASSWORD
keyPassword=YOUR_KEY_PASSWORD
keyAlias=truckbhai
storeFile=../truckbhai-release-key.keystore
```

### 3. Update build.gradle
Add to `android/app/build.gradle`:
```gradle
def keystorePropertiesFile = rootProject.file("keystore.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    signingConfigs {
        release {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile file(keystoreProperties['storeFile'])
            storePassword keystoreProperties['storePassword']
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```

### 4. Build Release APK
```bash
cd android
.\gradlew.bat assembleRelease
```

The signed APK will be at:
```
android/app/build/outputs/apk/release/app-release.apk
```

## Troubleshooting

### Java Version Issues
If you get "Unsupported class file major version" error:
- Ensure you're using Java 17 or 21
- Check with: `java -version`
- Set JAVA_HOME environment variable to correct JDK

### Gradle Build Fails
- Clean the build: `.\gradlew.bat clean`
- Delete `.gradle` folder in android directory
- Try again: `.\gradlew.bat assembleDebug`

### Capacitor Sync Issues
- Delete `android/app/src/main/assets/public` folder
- Run `npx cap sync android` again

## Current Build Status
The Gradle build is currently running. First-time builds take 5-10 minutes as they download dependencies.

Check the `android/app/build/outputs/apk/debug/` folder for the generated APK once the build completes.

## App Information
- **App Name**: TruckBhai
- **Package ID**: com.truckbhai.app
- **Version**: 1.0 (versionCode 1)
- **Min SDK**: Check `android/variables.gradle`
- **Target SDK**: Check `android/variables.gradle`

## Next Steps After Build
1. Test the APK on a physical device
2. Test all features (login, booking, notifications, etc.)
3. Fix any issues
4. Build release APK for production
5. Upload to Google Play Store