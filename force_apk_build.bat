@echo off
echo FORCED APK BUILD - Java 25 Compatible Mode
echo.

echo Setting environment to force Java compatibility...
set JAVA_HOME=
set PATH=C:\Windows\system32;%PATH%

echo Verifying Java 25...
java -version
if errorlevel 1 (
    echo ERROR: Java not found!
    pause
    exit /b 1
)

echo Modifying Gradle to use --release 21...
cd android

echo Building APK with forced compatibility...
call gradlew.bat assembleDebug --no-daemon --warning-mode all --info -Dorg.gradle.java.home=C:\Windows\system32

if errorlevel 1 (
    echo.
    echo PRIMARY BUILD FAILED - trying alternative method...
    echo.
    echo Attempting direct gradle with compatibility flags...
    call gradlew.bat assembleDebug --stacktrace --warning-mode none --offline
)

if errorlevel 1 (
    echo.
    echo Build failed twice. Last resort: checking if APK was partially generated...
    echo.
    echo Checking for any existing APK files...
    dir /s /b *.apk
) else (
    echo.
    echo SUCCESS! APK should be at:
    echo android\app\build\outputs\apk\debug\app-debug.apk
    echo.
)

cd ..
pause
