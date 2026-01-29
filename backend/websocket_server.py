from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import asyncio
import json
from pathlib import Path
from typing import Set

class WebSocketServer:
    def __init__(self, audio_capture, audio_processor):
        self.app = FastAPI(title="Audio Visualizer API")
        self.audio_capture = audio_capture
        self.audio_processor = audio_processor
        self.active_connections: Set[WebSocket] = set()
        self.is_broadcasting = False
        self.broadcast_task = None

        self._setup_routes()

    def _setup_routes(self):
        frontend_path = Path(__file__).parent.parent / "frontend"
        
        @self.app.get("/")
        async def read_root():
            return FileResponse(frontend_path / "index.html")

        self.app.mount("/static", StaticFiles(directory=str(frontend_path)), name="static")

        @self.app.websocket("/ws")
        async def websocket_endpoint(websocket: WebSocket):
            await self.connect(websocket)
            try:
                while True:
                    await websocket.receive_text()
            except WebSocketDisconnect:
                self.disconnect(websocket)

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.add(websocket)
        print(f"Client connected. Total connections: {len(self.active_connections)}")

        if not self.is_broadcasting:
            self.broadcast_task = asyncio.create_task(self.broadcast_audio_data())

    def disconnect(self, websocket: WebSocket):
        self.active_connections.discard(websocket)
        print(f"Client disconnected. Total connections: {len(self.active_connections)}")

    async def broadcast_audio_data(self):
        self.is_broadcasting = True
        print("Starting audio broadcast loop")

        try:
            while self.active_connections:
                audio_data = self.audio_capture.get_audio_data()
                
                if audio_data is not None:
                    processed_data = self.audio_processor.process_audio(audio_data)
                    message = json.dumps(processed_data)

                    disconnected = set()
                    for connection in self.active_connections:
                        try:
                            await connection.send_text(message)
                        except Exception as e:
                            print(f"Error sending to client: {e}")
                            disconnected.add(connection)

                    self.active_connections -= disconnected

                await asyncio.sleep(0.033)

        finally:
            self.is_broadcasting = False
            print("Audio broadcast loop stopped")
