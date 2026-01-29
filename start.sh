#!/bin/bash

PROJECT_DIR="/home/kadusalles/Codiggo/Jarro"
VENV_DIR="$PROJECT_DIR/venv"
PYTHON="$VENV_DIR/bin/python"

cd "$PROJECT_DIR"

source "$VENV_DIR/bin/activate"

$PYTHON main.py &
SERVER_PID=$!

sleep 5

chromium-browser \
    --kiosk \
    --noerrdialogs \
    --disable-infobars \
    --disable-session-crashed-bubble \
    --app=http://localhost:8000 &

wait $SERVER_PID
