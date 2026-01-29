import uvicorn
import signal
import sys
from backend.audio_capture import AudioCapture
from backend.audio_processor import AudioProcessor
from backend.websocket_server import WebSocketServer

def signal_handler(sig, frame):
    print("\nShutting down...")
    sys.exit(0)

def main():
    signal.signal(signal.SIGINT, signal_handler)

    sample_rate = 44100
    block_size = 2048

    print("Initializing audio visualizer...")
    
    audio_capture = AudioCapture(
        sample_rate=sample_rate,
        block_size=block_size,
        channels=1
    )

    audio_processor = AudioProcessor(
        sample_rate=sample_rate,
        fft_size=block_size
    )

    server = WebSocketServer(audio_capture, audio_processor)

    audio_capture.start()

    print("Starting server on http://0.0.0.0:8000")
    print("Open in browser: http://localhost:8000")
    print("Press Ctrl+C to stop")

    try:
        uvicorn.run(
            server.app,
            host="0.0.0.0",
            port=8000,
            log_level="info"
        )
    finally:
        audio_capture.stop()
        print("Server stopped")

if __name__ == "__main__":
    main()
