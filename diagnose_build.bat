@echo off
setlocal enabledelayedexpansion

echo --- Setting up JDK 21 environment ---
set "JDK_PATH=jdk21_extracted\jdk-21.0.8+9"
set "JAVA_HOME=%CD%\!JDK_PATH!"
set "PATH=!JAVA_HOME!\bin;!PATH!"

echo --- Verifying Java version ---
java -version

echo --- Running Gradle build with diagnostics ---
cd android
call gradlew.bat assembleDebug --info --stacktrace
