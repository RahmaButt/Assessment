from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import logging
import os
from dotenv import load_dotenv
import traceback
from groq import Groq

# -------------------- Logging --------------------

logger = logging.getLogger("supportlens.llm")
logging.basicConfig(level=logging.INFO)

# -------------------- Load .env --------------------
load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
# Use supported model
GROQ_MODEL = os.getenv("GROQ_MODEL", "llama-3.1-8b-instant")

# -------------------- Groq Client --------------------
client = None

if GROQ_API_KEY:
    try:
        client = Groq(api_key=GROQ_API_KEY.strip())
        logger.info("Groq client initialized successfully.")
    except Exception as exc:
        logger.error("Groq client failed to initialize: %s\n%s", exc, traceback.format_exc())
else:
    logger.warning("GROQ_API_KEY not found in .env")

# -------------------- System Prompt --------------------
SYSTEM_PROMPT = (
    "You are a polite, helpful customer support agent for a SaaS billing platform. "
    "Treat each question independently, answer within 2-4 short sentences, "
    "and provide next steps if necessary."
)

CLASSIFICATION_CATEGORIES = [
    "Billing",
    "Refund",
    "Account Access",
    "Cancellation",
    "General Inquiry",
]

CLASSIFICATION_SYSTEM_PROMPT = (
    "You are a concise triage assistant whose sole job is to pick exactly one "
    "category from the fixed list shown below for the given conversation. "
    "Do not add explanations, context, or punctuation beyond the category name."
)

CLASSIFICATION_USER_PROMPT_TEMPLATE = (
    "User message:\n"
    "{user_message}\n\n"
    "Bot response:\n"
    "{bot_response}\n\n"
    "Instructions:\n"
    "- Carefully read both the user message and the bot response.\n"
    "- Select the single category that best describes what the user is asking for.\n"
    "- If the conversation mentions multiple concerns, choose the category that "
    "represents the user's most urgent intent (Cancellation > Refund > Billing > "
    "Account Access > General Inquiry).\n"
    "- Only return one of: Billing, Refund, Account Access, Cancellation, General Inquiry."
)

# ---------------------------------request body------------------------------
class ChatRequest(BaseModel):
    message: str

def _call_groq(user_message: str) -> str | None:
    if not client:
        logger.warning("Groq client not initialized.")
        return None

    try:
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message.strip()},
            ],
            temperature=0.4,
            max_tokens=250,
        )
        text = response.choices[0].message.content.strip()
        logger.info("Groq response length=%s", len(text))
        return text
    except Exception as exc:
        logger.error("Groq request failed: %s\n%s", exc, traceback.format_exc())
    return None


def _call_groq_for_classification(user_message: str, bot_response: str) -> str | None:
    if not client:
        logger.warning("Groq client not initialized for classification.")
        return None

    user_prompt = CLASSIFICATION_USER_PROMPT_TEMPLATE.format(
        user_message=user_message.strip(),
        bot_response=bot_response.strip(),
    )

    try:
        response = client.chat.completions.create(
            model=GROQ_MODEL,
            messages=[
                {"role": "system", "content": CLASSIFICATION_SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.0,
            max_tokens=10,
        )
        text = response.choices[0].message.content.strip()
        return _normalize_category(text)
    except Exception as exc:
        logger.error("Groq classification failed: %s\n%s", exc, traceback.format_exc())
    return None


def _normalize_category(value: str) -> str | None:
    if not value:
        return None
    normalized = value.strip().splitlines()[0].strip()
    for category in CLASSIFICATION_CATEGORIES:
        if normalized.lower() == category.lower():
            return category
    return None


def _heuristic_classification(user_message: str, bot_response: str) -> str:
    combined = f"{user_message} {bot_response}".lower()
    if "cancel" in combined:
        return "Cancellation"
    if "refund" in combined:
        return "Refund"
    if "charge" in combined or "billing" in combined or "price" in combined:
        return "Billing"
    if "password" in combined or "login" in combined or "access" in combined:
        return "Account Access"
    return "General Inquiry"

def generate_chatbot_response(user_message: str) -> str:
    text = _call_groq(user_message)
    if text:
        return text

    logger.error("LLM fallback triggered for user_message=%s", user_message)
    return (
        "I'm sorry, the AI responder is temporarily unavailable. "
        "Please try again shortly or contact support."
    )

def classify_trace(user_message: str, bot_response: str) -> str:
    category = _call_groq_for_classification(user_message, bot_response)
    if category:
        logger.info("LLM classified trace as %s", category)
        return category

    fallback = _heuristic_classification(user_message, bot_response)
    logger.warning(
        "Classification fallback used for trace (user_message=%s bot_response=%s) -> %s",
        user_message,
        bot_response,
        fallback,
    )
    return fallback

# -----------------FastAPI----------------------
app = FastAPI(title="Groq Chatbot API")

@app.post("/chat")
def chat(req: ChatRequest):
    try:
        response = generate_chatbot_response(req.message)
        category = classify_trace(req.message, response)
        return {"response": response, "category": category}
    except Exception as e:
        logger.error("Error processing chat request: %s\n%s", e, traceback.format_exc())
        raise HTTPException(status_code=500, detail="Internal Server Error")

@app.get("/")
def root():
    return {"message": "Groq Chatbot API is running. POST to /chat with JSON { 'message': '...' }"}
