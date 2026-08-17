from app.core.config import settings
import urllib.request
import json

payload = json.dumps({
    "model": "llama3-8b-8192",
    "messages": [{"role": "user", "content": "say hi"}],
    "max_tokens": 5
}).encode()

req = urllib.request.Request(
    "https://api.groq.com/openai/v1/chat/completions",
    data=payload,
    headers={
        "Content-Type": "application/json",
        "Authorization": f"Bearer {settings.groq_api_key}"
    },
    method="POST"
)

try:
    with urllib.request.urlopen(req) as resp:
        print("SUCCESS:", resp.read().decode()[:100])
except urllib.error.HTTPError as e:
    print("ERROR:", e.code, e.read().decode())