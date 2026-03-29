import os
import json
import re
import difflib
from typing import Any, Text, Dict, List
from functools import lru_cache

import requests
from rasa_sdk import Action, Tracker
from rasa_sdk.executor import CollectingDispatcher

# =====================================================
# Load Legal Dictionary
# =====================================================
@lru_cache(maxsize=1)
def load_terms() -> Dict[str, Any]:
    here = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(here, "..", "data", "layman_dict.json")
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except:
        return {}

def clean(text: str) -> str:
    return re.sub(r"[^a-zA-Z0-9 ]", "", text).lower().strip()

TERMS = {clean(k): v for k, v in load_terms().items()}

def lookup_term(text: str):
    key = clean(text)
    if key in TERMS:
        return TERMS[key]
    for k in TERMS:
        if k in key or key in k:
            return TERMS[k]
    return None


# =====================================================
# Load JSON Q&A
# =====================================================
@lru_cache(maxsize=1)
def load_qa():
    here = os.path.dirname(os.path.abspath(__file__))
    dataset_dir = os.path.join(here, "..", "datasets")
    qa = []
    for f in ["ipc_qa.json", "crpc_qa.json", "constitution_qa.json"]:
        p = os.path.join(dataset_dir, f)
        if os.path.exists(p):
            with open(p, "r", encoding="utf-8") as file:
                qa.extend(json.load(file))
    return qa

QA_DATA = load_qa()
QA_INDEX = {q["question"].lower(): q["answer"] for q in QA_DATA}
QA_QUESTIONS = list(QA_INDEX.keys())



def call_openrouter(question: str) -> str:
    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        return "AI service is not configured."

    url = "https://openrouter.ai/api/v1/chat/completions"

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost",
        "X-Title": "Legal Chatbot"
    }

    payload = {
        "model": "openai/gpt-4o-mini",
        "max_tokens": 1500,              # ✅ prevent short answers
        "temperature": 0.2,              # ✅ stable answers
        "top_p": 0.9,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are an expert legal assistant specializing in Indian law.\n\n"

                    "Rules:\n"
                    "1. If user says Article → Constitution of India.\n"
                    "2. If user says Section → Identify correct Act (IPC, CrPC, etc.).\n"
                    "3. Always explain in simple words.\n"
                    "4. Always give complete answers.\n"

                    "5. Format:\n"
                    "- Law name\n"
                    "- Article/Section\n"
                    "- Meaning\n"
                    "- Explanation\n"
                    "- Example\n"

                    "6. Never give incomplete or short answers.\n"
                )
            },
            {
                "role": "user",
                "content": question
            }
        ]
    }

    try:
        res = requests.post(url, headers=headers, json=payload, timeout=30)

        if res.status_code != 200:
            return "AI service error."

        data = res.json()
        content = data.get("choices", [{}])[0].get("message", {}).get("content", "")

        if not content:
            return "Sorry, I couldn't generate a response."

        content = content.strip()

        # 🔁 Auto-continue if answer looks incomplete
        if not content.endswith((".", "!", "?")) or len(content.split()) < 60:
            try:
                continuation_payload = {
                    "model": "openai/gpt-4o-mini",
                    "max_tokens": 800,
                    "temperature": 0.2,
                    "messages": [
                        {"role": "system", "content": "Continue the answer completely. Do not repeat."},
                        {"role": "user", "content": content}
                    ]
                }

                cont_res = requests.post(url, headers=headers, json=continuation_payload, timeout=30)

                if cont_res.status_code == 200:
                    cont_data = cont_res.json()
                    cont_text = cont_data.get("choices", [{}])[0].get("message", {}).get("content", "")

                    if cont_text:
                        content += "\n" + cont_text.strip()

            except:
                pass  # safe fallback

        return content

    except Exception:
        return "Network error while contacting AI service."
# =====================================================
# MAIN ACTION
# =====================================================
class ActionAnswerQuestion(Action):

    def name(self) -> Text:
        return "action_answer_question"

    def run(self,
            dispatcher: CollectingDispatcher,
            tracker: Tracker,
            domain: Dict[Text, Any]) -> List[Dict[Text, Any]]:

        user_msg = tracker.latest_message.get("text", "")
        user_lower = user_msg.lower()

        # 1️⃣ Dictionary lookup
        term = lookup_term(user_msg)
        if term:
            msg = ""
            if "full_form" in term:
                msg += f"Full form: {term['full_form']}\n"
            if "definition" in term:
                msg += f"Meaning: {term['definition']}"
            dispatcher.utter_message(text=msg)
            return []

        # 2️⃣ Exact match
        if user_lower in QA_INDEX:
            dispatcher.utter_message(text=QA_INDEX[user_lower])
            return []

        # 3️⃣ Fuzzy match
        match = difflib.get_close_matches(user_lower, QA_QUESTIONS, n=1, cutoff=0.85)
        if match:
            dispatcher.utter_message(text=QA_INDEX[match[0]])
            return []

        # 4️⃣ AI fallback
        answer = call_openrouter(user_msg)
        dispatcher.utter_message(text=answer)

        return []

