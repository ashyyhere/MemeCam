@echo off
start "MemeCam Server" node server.js
echo Opening http://localhost:8123 in your browser...
timeout /t 2 >nul
start http://localhost:8123
