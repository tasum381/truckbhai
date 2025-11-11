@echo off
echo ========================================
echo TruckBhai RELEASE APK Build Script
echo ========================================
echo.
echo WARNING: This builds a RELEASE APK
echo Make sure you have configured signing keys!
echo.
pause

echo Step 1: Building web application...
call npm run build
if errorlevel 1 (
    echo ERROR: Web build failed!
    pause
    exit /b 1
)
echo Web build completed successfully!
echo.

echo Step 2: Syncing with Android...
call npx cap sync android
if errorlevel 1 (
    echo ERROR: Capacitor sync failed!
    pause
    exit /b 1
)
echo Sync completed successfully!
echo.

echo Step 3: Building Android RELEASE APK...
cd android
call gradlew.bat assembleRelease
if errorlevel 1 (
    echo ERROR: Android build failed!
    cd ..
    pause
    exit /b 1
)
cd ..
echo.

echo ========================================
echo BUILD SUCCESSFUL!
echo ========================================
echo.
echo APK Location: android\app\build\outputs\apk\release\app-release.apk
echo.
echo This is a SIGNED RELEASE APK ready for distribution.
echo.
pause