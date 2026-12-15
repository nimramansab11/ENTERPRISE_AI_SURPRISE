
import os
from groq import Groq
from dotenv import load_dotenv

from backend.prompts import SYSTEM_PROMPT

load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

client = Groq(api_key=api_key) if api_key else None

# Temporary conversation memory
conversation_memory = {}

MODEL_NAME = "openai/gpt-oss-120b"


def generate_response(message, session_id):

    if not api_key or client is None:
        raise ValueError("Groq API key is missing.")

    if not message or not message.strip():
        raise ValueError("Message cannot be empty.")

    if session_id not in conversation_memory:
        conversation_memory[session_id] = [
            {
                "role": "system",
                "content": SYSTEM_PROMPT
            }
        ]

    history = conversation_memory[session_id]

    history.append({
        "role": "user",
        "content": message
    })

    try:
        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=history,
            temperature=0.5,
           max_completion_tokens=1024
        )

        ai_response = response.choices[0].message.content

        history.append({
            "role": "assistant",
            "content": ai_response
        })

        return ai_response

    except Exception:
        history.pop()
        raise
