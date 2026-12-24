
from fastapi import WebSocket


class ConnectionManager:
    def __init__(self):
        # Store connections separately for each user
        self.active_connections = {}

    async def connect(self, websocket: WebSocket, user_id: int):
        await websocket.accept()

        if user_id not in self.active_connections:
            self.active_connections[user_id] = []

        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: int):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)

            # Remove user entry when no connections remain
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def broadcast(self, user_id: int, message: dict):
        connections = self.active_connections.get(user_id, [])

        for connection in connections[:]:
            await connection.send_json(message)


manager = ConnectionManager()
