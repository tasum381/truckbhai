@echo off
cd android
gradlew.bat assembleDebug
cd ..
echo.
echo Build complete! Check for APK at:
echo android\app\build\outputs\apk\debug\app-debug.apk
echo.
pause
