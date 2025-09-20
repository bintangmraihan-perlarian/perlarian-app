@echo off
echo Getting SHA-1 Certificate Fingerprint for Android Debug Keystore
echo.

REM Try different common locations for keytool
set "KEYTOOL_FOUND=0"

REM Check if keytool is in PATH
where keytool >nul 2>&1
if %errorlevel% == 0 (
    set "KEYTOOL_CMD=keytool"
    set "KEYTOOL_FOUND=1"
    echo Found keytool in PATH
    goto :run_keytool
)

REM Check common Java JDK locations
for /d %%i in ("C:\Program Files\Java\jdk*") do (
    if exist "%%i\bin\keytool.exe" (
        set "KEYTOOL_CMD=%%i\bin\keytool.exe"
        set "KEYTOOL_FOUND=1"
        echo Found keytool at: %%i\bin\keytool.exe
        goto :run_keytool
    )
)

REM Check Android Studio JDK
if exist "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" (
    set "KEYTOOL_CMD=C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe"
    set "KEYTOOL_FOUND=1"
    echo Found keytool in Android Studio JDK
    goto :run_keytool
)

REM Check user's local Android Studio
if exist "%LOCALAPPDATA%\Android\Sdk\tools\bin\keytool.exe" (
    set "KEYTOOL_CMD=%LOCALAPPDATA%\Android\Sdk\tools\bin\keytool.exe"
    set "KEYTOOL_FOUND=1"
    echo Found keytool in Android SDK
    goto :run_keytool
)

if %KEYTOOL_FOUND% == 0 (
    echo.
    echo ERROR: Could not find keytool.exe
    echo.
    echo Please install Java JDK or Android Studio, or manually locate keytool.exe
    echo.
    echo Common locations:
    echo - C:\Program Files\Java\jdk-XX.X.X\bin\keytool.exe
    echo - C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe
    echo.
    echo You can also try using Expo's fingerprint: 19:DB:7A:6C:8D:55:6F:92:7A:B5:65:E4:0E:FB:20:9F:05:6B:1D:B8
    goto :end
)

:run_keytool
echo.
echo Running keytool to get SHA-1 fingerprint...
echo.

set "KEYSTORE_PATH=%USERPROFILE%\.android\debug.keystore"

if not exist "%KEYSTORE_PATH%" (
    echo.
    echo DEBUG KEYSTORE NOT FOUND!
    echo Expected location: %KEYSTORE_PATH%
    echo.
    echo You may need to:
    echo 1. Run your Expo app once to generate the debug keystore
    echo 2. Or use Expo's development fingerprint: 19:DB:7A:6C:8D:55:6F:92:7A:B5:65:E4:0E:FB:20:9F:05:6B:1D:B8
    goto :end
)

"%KEYTOOL_CMD%" -list -v -keystore "%KEYSTORE_PATH%" -alias androiddebugkey -storepass android -keypass android

echo.
echo Look for the "SHA1:" line in the output above.
echo Copy the fingerprint (format: XX:XX:XX:XX:...)

:end
echo.
pause
