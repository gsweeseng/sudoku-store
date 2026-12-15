@echo off
title SUDOKU Store
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Please install Node.js 22 or newer from https://nodejs.org
  pause
  exit /b 1
)
echo Starting the store... keep this window open. Close it to stop the store.
echo Open http://localhost:3000 in your browser.
node server.js
echo.
echo The store has stopped.
pause
