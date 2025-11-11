@echo off
echo ==========================================
echo CUSTOM TRUCKBHAI APK BUILD
echo ==========================================
echo.

REM Change to android directory
cd android

REM Use system Java instead of the broken JDK 21 path
set JAVA_HOME=

REM Build the APK
gradlew.bat clean
gradlew.bat assembleDebug --no-daemon --info --stacktrace

REM Check if build succeeded
if %errorlevel% equ 0 (
    echo.
    echo ==========================================
    echo APK BUILD SUCCESSFUL!
    echo ==========================================
    echo.
    echo APK Location:
    echo android\app\build\outputs\apk\debug\app-debug.apk
    echo.
    pause
) else (
    echo.
    echo ERROR: APK build failed with error code %errorlevel%
    echo.
    pause
)
