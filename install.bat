@echo off
setlocal
set "SCRIPT_DIR=%~dp0"
set "SCRIPT_DIR=%SCRIPT_DIR:~0,-1%"
cd /d "%SCRIPT_DIR%"

REM Node (node_modules) と Python (requirements.txt) の両方をインストール（デフォルト）
node "%~dp0node-installer.mjs"

REM Node (node_modules) のみ: 上を REM で止め、下の REM を外す
REM node "%~dp0node-installer.mjs" --node

REM Python (requirements.txt) のみ: 上を REM で止め、下の REM を外す
REM node "%~dp0node-installer.mjs" --python

REM Ollama のみ: 上を REM で止め、下の REM を外す
REM node "%~dp0node-installer.mjs" --ollama

exit /b %errorlevel%
