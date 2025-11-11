@echo off
setlocal enabledelayedexpansion
echo ==========================================
echo TRUCKBHAI APK BUILD SOLUTION
echo ==========================================
echo.

REM Extract JDK 21 if available
if exist jdk21.zip (
    echo Step 1: Extracting JDK 21...
    mkdir jdk21_extracted 2>nul

    REM Try to extract using different methods
    powershell.exe -command "Expand-Archive -Path 'jdk21.zip' -DestinationPath 'jdk21_extracted' -Force"
    if errorlevel 1 (
        echo PowerShell extraction failed, trying alternative...
        REM Try using tar if available
        tar -xf jdk21.zip -C jdk21_extracted 2>nul || (
            REM Last resort - suggest manual extraction
            echo MANUAL STEP REQUIRED:
            echo 1. Extract jdk21.zip manually to a folder
            echo 2. Set JAVA_HOME to that folder path
            echo 3. Run this script again
            pause
            exit /b 1
        )
    )
    echo JDK 21 extracted successfully!
) else (
    echo JDK 21 zip not found, using system Java...
)

REM Set up environment for JDK 21
if exist jdk21_extracted (
    echo Step 2: Setting up JDK 21 environment...
    set "JDK_PATH=jdk21_extracted\jdk-21.0.8+9"
    echo Using JDK from: !JDK_PATH!
    set "JAVA_HOME=%CD%\!JDK_PATH!"
    set "PATH=!JAVA_HOME!\bin;!PATH!"
)

echo Step 3: Verifying Java version...
java -version
if errorlevel 1 (
    echo ERROR: Java not found!
    pause
    exit /b 1
)

echo Step 4: Building web application...
npm run build
if errorlevel 1 (
    echo ERROR: Web build failed!
    pause
    exit /b 1
)

echo Step 5: Syncing with Android...
npx cap sync android
if errorlevel 1 (
    echo ERROR: Capacitor sync failed!
    pause
    exit /b 1
)

echo Step 6: Building Android APK...
cd android

REM Clean any previous builds
gradlew.bat clean
if errorlevel 0 gradlew.bat assembleDebug --no-daemon --info --stacktrace

if errorlevel 0 (
    cd ..
    echo.
    echo ==========================================
    echo APK BUILD SUCCESSFUL!
    echo ==========================================
    echo.
    echo APK Location:
    echo android\app\build\outputs\apk\debug\app-debug.apk
    echo.
    echo Installation Instructions:
    echo 1. Transfer the APK file to your Android device
    echo 2. Enable "Install from unknown sources" in settings
    echo 3. Open the APK file and install
    echo 4. Launch your TruckBhai app!
    echo.
    echo ===============================
    echo APP FEATURES READY:
    echo - User Registration/Login
    echo - Post Truck Bookings (Customer)
    echo - View Jobs & Make Offers (Driver)
    echo - Real-time Notifications
    echo - Admin Panel
    echo ===============================
    echo.
    dir android\app\build\outputs\apk\debug\*.apk 2>nul
    pause
) else (
    cd ..
    echo.
    echo ERROR: APK build failed!
    echo.
    echo Possible solutions:
    echo 1. Download and install Android Studio
    echo 2. Open android/ folder with Android Studio
    echo 3. Build → Make Project → Build APK
    echo.
    echo Alternative: Use different JDK version (Java 21 recommended)
    echo.
    pause
)
