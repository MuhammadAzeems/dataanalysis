@echo off
echo === Albania HDR React Dashboard ===
echo.
echo [1/2] Preparing data...
python prepare_dashboard_data.py
if errorlevel 1 exit /b 1
echo.
echo [2/2] Starting React dashboard (no Node.js needed)...
echo Open http://localhost:3000 in your browser
python serve_react_dashboard.py
