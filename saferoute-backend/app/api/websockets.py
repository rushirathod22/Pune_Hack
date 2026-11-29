from typing import Dict, List
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(tags=["WebSockets"])

class ConnectionManager:
    def __init__(self):
        self.rooms: Dict[str, List[WebSocket]] = {}

    async def connect(self, room_id: str, websocket: WebSocket):
        await websocket.accept()
        if room_id not in self.rooms:
            self.rooms[room_id] = []
        self.rooms[room_id].append(websocket)

    def disconnect(self, room_id: str, websocket: WebSocket):
        if room_id in self.rooms and websocket in self.rooms[room_id]:
            self.rooms[room_id].remove(websocket)
            if not self.rooms[room_id]:
                del self.rooms[room_id]

    async def broadcast_to_room(self, room_id: str, message: str, exclude: WebSocket | None = None):
        if room_id in self.rooms:
            for conn in list(self.rooms[room_id]):
                if conn is not exclude:
                    try:
                        await conn.send_text(message)
                    except Exception:
                        pass

manager = ConnectionManager()

@router.websocket("/ws/emergency/{emergency_id}")
async def emergency_ws(websocket: WebSocket, emergency_id: str):
    await manager.connect(f"emg_{emergency_id}", websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.broadcast_to_room(f"emg_{emergency_id}", data, exclude=websocket)
    except WebSocketDisconnect:
        manager.disconnect(f"emg_{emergency_id}", websocket)

@router.websocket("/ws/webrtc/{session_id}")
async def webrtc_signaling_ws(websocket: WebSocket, session_id: str):
    """WebRTC peer-to-peer signaling channel (SDP offer/answer and ICE candidates)."""
    await manager.connect(f"rtc_{session_id}", websocket)
    try:
        while True:
            data = await websocket.receive_text()
            await manager.broadcast_to_room(f"rtc_{session_id}", data, exclude=websocket)
    except WebSocketDisconnect:
        manager.disconnect(f"rtc_{session_id}", websocket)
