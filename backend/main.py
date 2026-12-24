
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import jwt
from jwt.exceptions import InvalidTokenError

from database import engine, Base, SessionLocal
import models
from auth import router as auth_router, SECRET_KEY, ALGORITHM
from routes import equipment
from websocket_manager import manager

app = FastAPI()

# Allow React frontend to communicate with FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(equipment.router)
app.include_router(auth_router)

@app.get("/")
def home():
    return {
        "message": "Equipment Tracker API is running"
    }

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):

    # Get JWT token from React frontend
    token = websocket.query_params.get("token")

    if not token:
        await websocket.close(code=1008)
        return

    # Validate JWT token
    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = int(payload.get("sub"))

    except (InvalidTokenError, TypeError, ValueError):
        await websocket.close(code=1008)
        return

    # Verify that the user exists
    db = SessionLocal()

    try:
        user = db.query(models.User).filter(
            models.User.id == user_id
        ).first()

        if user is None:
            await websocket.close(code=1008)
            return

    finally:
        db.close()

    # Connect this WebSocket to the authenticated user
    await manager.connect(websocket, user_id)

    try:
        while True:
            await websocket.receive_text()

    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)