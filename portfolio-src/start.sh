#!/bin/sh
cd "$(dirname "$0")"
echo "Portfolio sur http://localhost:8080  (Ctrl+C pour arrêter)"
(python3 -m http.server 8080 || python -m http.server 8080)
