import os

from flask import Flask, jsonify, request

from analyzer import analyze

app = Flask(__name__)
app.json.ensure_ascii = False

MAX_TEXT_LENGTH = 5000


@app.get("/health")
def health():
    return jsonify({"status": "ok"})


@app.post("/analyze")
def analyze_task():
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict):
        return jsonify({"error": "Тело запроса должно быть JSON-объектом"}), 400

    text = payload.get("text")
    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "Поле text обязательно и должно быть непустой строкой"}), 400
    if len(text) > MAX_TEXT_LENGTH:
        return jsonify({"error": f"Текст не должен быть длиннее {MAX_TEXT_LENGTH} символов"}), 400

    return jsonify(analyze(text))


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
