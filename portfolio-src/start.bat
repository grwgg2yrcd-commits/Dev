@echo off
cd /d "%~dp0"
echo Portfolio sur http://localhost:8080  (Ctrl+C pour arreter)
(py -m http.server 8080) || (python -m http.server 8080)
