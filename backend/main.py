
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

from backend.chatbot import generate_response


BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"


app = FastAPI(
    title="Enterprise AI Support Assistant",
    version="1.0.0"
)


# Frontend static files
app.mount(
    "/static",
    StaticFiles(directory=str(FRONTEND_DIR)),
    name="static"
)


# Request model
class ChatRequest(BaseModel):
    message: str
    session_id: str


# Home page
@app.get("/")
def home():
    return FileResponse(FRONTEND_DIR / "index.html")


# Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    if not request.session_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Session ID is required."
        )

    try:
        answer = generate_response(
            request.message,
            request.session_id
        )

        return {
            "success": True,
            "response": answer,
            "session_id": request.session_id
        }

    except ValueError as error:
        print("VALIDATION ERROR:", repr(error))

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        print("CHAT ERROR:", repr(error))

        raise HTTPException(
            status_code=502,
            detail=str(error)
        )
