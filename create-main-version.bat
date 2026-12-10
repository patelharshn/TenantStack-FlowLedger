@echo off
setlocal EnableExtensions

rem ============================================================================
rem  FlowLedger - create the client "main version" zip
rem
rem  Run this file by double-click (or: create-main-version.bat nopause).
rem  It NEVER changes your working project. It builds the package in a copy:
rem
rem    1. copies  main\  to  release\_stage\main   (without node_modules, git, tests, *.md ...)
rem    2. replaces the .env with the generic client .env
rem    3. clears cache, debugbar, session, log, view folders
rem    4. runs  npm install  and  npm run build  inside the copy
rem    5. copies the client documents into  release\_stage\document
rem    6. zips  main + document  to  release\FlowLedger-main-version.zip  using WinRAR
rem
rem  storage\app\public (the media folder) is kept as it is. storage:link is run in the copy.
rem  It does not touch your response or route files.
rem ============================================================================

set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

set "SRC=%ROOT%\main"
set "DOCS=%ROOT%\docs\codester"
set "OUT=%ROOT%\release"
set "STAGE=%OUT%\_stage"
set "ZIP=%OUT%\FlowLedger-main-version.zip"

rem Client documents to put in the "document" folder (edit this list if needed)
set "DOC_FILES=01-installation-guide.md 02-user-documentation.md 04-CHANGELOG.md 06-recurring-invoices-explained.md"

rem Set to 1 to delete the temporary copy after the zip is created
set "REMOVE_STAGE=1"

rem 0 = run storage:link in the copy, then remove the link before zipping (recommended).
rem     A link made on this computer points to a path of this computer, so it would be broken
rem     on the client's server. The installer creates a correct link there (and the media
rem     folder is already inside storage\app\public).
rem 1 = keep the link inside the zip (stored as a link, not as a copy of the files).
set "KEEP_STORAGE_LINK=0"

rem WinRAR location (WinRAR.exe is needed for zip format; Rar.exe can only make .rar files). Leave empty to detect it automatically, or set it yourself, for example:
rem set "WINRAR=D:\Tools\WinRAR\WinRAR.exe"
set "WINRAR="
set "PF86=%ProgramFiles(x86)%"

echo.
echo ===== FlowLedger main version builder =====
echo.

if not exist "%SRC%\artisan" (
    echo [ERROR] Project not found: %SRC%
    goto :failed
)
where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm was not found. Install Node.js first.
    goto :failed
)
where php >nul 2>&1
if errorlevel 1 (
    echo [ERROR] php was not found in PATH.
    goto :failed
)
if not defined WINRAR if exist "%ProgramFiles%\WinRAR\WinRAR.exe" set "WINRAR=%ProgramFiles%\WinRAR\WinRAR.exe"
if not defined WINRAR if exist "%PF86%\WinRAR\WinRAR.exe" set "WINRAR=%PF86%\WinRAR\WinRAR.exe"
if not defined WINRAR (
    echo [ERROR] WinRAR was not found. Install WinRAR or set the WINRAR path at the top of this file.
    goto :failed
)
echo WinRAR: %WINRAR%
where powershell >nul 2>&1
if errorlevel 1 (
    echo [ERROR] powershell was not found.
    goto :failed
)

echo [1/9] Preparing the release folder...
if exist "%STAGE%" rmdir /s /q "%STAGE%"
if exist "%ZIP%" del /f /q "%ZIP%"
mkdir "%STAGE%\main"
mkdir "%STAGE%\document"

echo [2/9] Copying the project (node_modules, git, tests and the public\storage link are skipped)...
robocopy "%SRC%" "%STAGE%\main" /E /XJ /NFL /NDL /NJH /NJS /NP /XD node_modules .git .github .idea .vscode .fleet tests "%SRC%\public\storage" >nul
if errorlevel 8 (
    echo [ERROR] Copying the project failed.
    goto :failed
)

echo [3/9] Removing files that must not go to the client...
del /f /q "%STAGE%\main\*.md" >nul 2>&1
del /f /q "%STAGE%\main\phpunit.xml" >nul 2>&1
del /f /q "%STAGE%\main\.phpunit.result.cache" >nul 2>&1
del /f /q "%STAGE%\main\.gitignore" >nul 2>&1
del /f /q "%STAGE%\main\.gitattributes" >nul 2>&1
del /f /q "%STAGE%\main\.editorconfig" >nul 2>&1
del /f /q "%STAGE%\main\public\hot" >nul 2>&1
del /f /q "%STAGE%\main\storage\installed" >nul 2>&1
del /f /q "%STAGE%\main\storage\app\cookie_data.csv" >nul 2>&1
if exist "%STAGE%\main\public\storage" rmdir "%STAGE%\main\public\storage" >nul 2>&1

echo [4/9] Replacing the .env file with the client .env...
php -r "echo 'base64:' . base64_encode(random_bytes(32));" > "%OUT%\key.tmp"
set /p APPKEY=<"%OUT%\key.tmp"
del /f /q "%OUT%\key.tmp" >nul 2>&1
set "ENVF=%STAGE%\main\.env"
if exist "%ENVF%" del /f /q "%ENVF%"
>>"%ENVF%" echo APP_NAME="FlowLedger"
>>"%ENVF%" echo APP_ENV=production
>>"%ENVF%" echo APP_KEY=%APPKEY%
>>"%ENVF%" echo APP_DEBUG=false
>>"%ENVF%" echo APP_TIMEZONE=UTC
>>"%ENVF%" echo APP_URL="http://localhost"
>>"%ENVF%" echo.
>>"%ENVF%" echo APP_LOCALE=en
>>"%ENVF%" echo APP_FALLBACK_LOCALE=en
>>"%ENVF%" echo APP_FAKER_LOCALE=en_US
>>"%ENVF%" echo.
>>"%ENVF%" echo LOG_CHANNEL=stack
>>"%ENVF%" echo LOG_LEVEL=error
>>"%ENVF%" echo.
>>"%ENVF%" echo DB_CONNECTION=mysql
>>"%ENVF%" echo DB_HOST="127.0.0.1"
>>"%ENVF%" echo DB_PORT="3306"
>>"%ENVF%" echo DB_USERNAME=test
>>"%ENVF%" echo DB_PASSWORD=test
>>"%ENVF%" echo DB_DATABASE=test
>>"%ENVF%" echo.
>>"%ENVF%" echo SESSION_DRIVER=file
>>"%ENVF%" echo SESSION_LIFETIME=120
>>"%ENVF%" echo CACHE_DRIVER=file
>>"%ENVF%" echo CACHE_STORE=file
>>"%ENVF%" echo QUEUE_CONNECTION=database
>>"%ENVF%" echo.
>>"%ENVF%" echo MAIL_MAILER=log
>>"%ENVF%" echo MAIL_FROM_ADDRESS="noreply@example.com"
>>"%ENVF%" echo MAIL_FROM_NAME="${APP_NAME}"
>>"%ENVF%" echo.
>>"%ENVF%" echo VITE_APP_NAME="${APP_NAME}"

echo [5/9] Clearing cache, debugbar, session, log and view files (the media folder is kept)...
if exist "%STAGE%\main\storage\debugbar" rmdir /s /q "%STAGE%\main\storage\debugbar"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$base='%STAGE%\main'; foreach($d in 'storage\logs','storage\framework\cache','storage\framework\sessions','storage\framework\views','storage\framework\testing','storage\app\private','bootstrap\cache'){ $p=Join-Path $base $d; if(-not (Test-Path -LiteralPath $p)){ New-Item -ItemType Directory -Path $p -Force | Out-Null }; Get-ChildItem -LiteralPath $p -Force | Where-Object { $_.Name -ne '.gitignore' } | Remove-Item -Recurse -Force; $g=Join-Path $p '.gitignore'; if(-not (Test-Path -LiteralPath $g)){ Set-Content -LiteralPath $g -Value '*' -Encoding ASCII } }"
if errorlevel 1 (
    echo [ERROR] Clearing the folders failed.
    goto :failed
)

echo [6/9] Keeping the media folder and running storage:link...
if not exist "%STAGE%\main\storage\app\public\media" mkdir "%STAGE%\main\storage\app\public\media"
if exist "%STAGE%\main\public\storage" rmdir "%STAGE%\main\public\storage" >nul 2>&1
pushd "%STAGE%\main"
php artisan storage:link --relative
if errorlevel 1 (
    echo     [WARNING] storage:link failed here. On Windows it needs Developer Mode or an Administrator prompt.
    echo     The package is still fine: the installer creates the link on the client server.
)
popd
if "%KEEP_STORAGE_LINK%"=="0" (
    if exist "%STAGE%\main\public\storage" rmdir "%STAGE%\main\public\storage" >nul 2>&1
)

echo [7/9] Installing node modules (npm install) and building the assets...
pushd "%STAGE%\main"
call npm install --no-audit --no-fund
if errorlevel 1 (
    popd
    echo [ERROR] npm install failed.
    goto :failed
)
call npm run build
if errorlevel 1 (
    popd
    echo [ERROR] npm run build failed.
    goto :failed
)
popd

echo [8/9] Adding the documents...
for %%F in (%DOC_FILES%) do (
    if exist "%DOCS%\%%F" (
        copy /y "%DOCS%\%%F" "%STAGE%\document\" >nul
    ) else (
        echo     [WARNING] Document not found: %%F
    )
)

echo [9/9] Creating the zip file with WinRAR (this can take a few minutes)...
pushd "%STAGE%"
set "RAROPT=-afzip -r -m3 -ibck"
if "%KEEP_STORAGE_LINK%"=="1" set "RAROPT=%RAROPT% -ol"
start "" /wait "%WINRAR%" a %RAROPT% "%ZIP%" main document
if errorlevel 1 (
    popd
    echo [ERROR] Creating the zip with WinRAR failed. The prepared folders are kept in: %STAGE%
    echo         You can add the "main" and "document" folders to a zip by hand.
    goto :failed
)
popd

if "%REMOVE_STAGE%"=="1" rmdir /s /q "%STAGE%"

echo.
echo ===== DONE =====
echo Zip file: %ZIP%
for %%A in ("%ZIP%") do echo Size: %%~zA bytes
echo.
echo Reminder: test the zip on a clean server before releasing it.
goto :end

:failed
echo.
echo ===== FAILED - the main version was not created =====
endlocal
if /i not "%~1"=="nopause" pause
exit /b 1

:end
endlocal
if /i not "%~1"=="nopause" pause
exit /b 0
