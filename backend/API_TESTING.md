# API Testing Guide — curl & Postman

Manual testing instructions for every backend endpoint. Make sure the
server is running first:

```
python app.py
```

Base URL: `http://localhost:5000`

---

## 1. GET /health

Checks that the server is alive.

### curl
```bash
curl http://localhost:5000/health
```

### Postman
- Method: `GET`
- URL: `http://localhost:5000/health`
- Body: none

### Expected response (200 OK)
```json
{
  "status": "ok",
  "service": "translator-api",
  "timestamp": "2026-07-03T10:00:00.000000+00:00"
}
```

---

## 2. GET /languages

Lists all supported language codes.

### curl
```bash
curl http://localhost:5000/languages
```

### Postman
- Method: `GET`
- URL: `http://localhost:5000/languages`
- Body: none

### Expected response (200 OK)
```json
{
  "languages": {
    "auto": "Auto Detect",
    "en": "English",
    "hi": "Hindi",
    "es": "Spanish",
    ...
  }
}
```

---

## 3. POST /translate

Translates text. `source_language` can be `"auto"` to auto-detect.

### curl — auto-detect source language
```bash
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d "{\"text\": \"Hello, how are you?\", \"source_language\": \"auto\", \"target_language\": \"hi\"}"
```

> On Mac/Linux you can use single quotes instead of escaped double quotes:
> ```bash
> curl -X POST http://localhost:5000/translate \
>   -H "Content-Type: application/json" \
>   -d '{"text": "Hello, how are you?", "source_language": "auto", "target_language": "hi"}'
> ```

### curl — explicit source language
```bash
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "Bonjour le monde", "source_language": "fr", "target_language": "en"}'
```

### Postman
- Method: `POST`
- URL: `http://localhost:5000/translate`
- Headers: `Content-Type: application/json`
- Body → raw → JSON:
```json
{
  "text": "Hello, how are you?",
  "source_language": "auto",
  "target_language": "hi"
}
```

### Expected response (200 OK)
```json
{
  "translated_text": "नमस्ते, आप कैसे हैं?",
  "detected_language": "en"
}
```

### Error cases to try

**Missing text** → expect `400`
```bash
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d '{"target_language": "hi"}'
```

**Missing target_language** → expect `400`
```bash
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello"}'
```

**Unsupported language code** → expect `400`
```bash
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello", "target_language": "xx"}'
```

**Same source and target language** → expect `400`
```bash
curl -X POST http://localhost:5000/translate \
  -H "Content-Type: application/json" \
  -d '{"text": "Hello", "source_language": "en", "target_language": "en"}'
```

All error responses look like:
```json
{ "error": "Human-readable message here" }
```

---

## 4. GET /history

Returns the last 50 translations made since the server started (in-memory
— resets on restart).

### curl
```bash
curl http://localhost:5000/history
```

### Postman
- Method: `GET`
- URL: `http://localhost:5000/history`
- Body: none

### Expected response (200 OK)
```json
{
  "history": [
    {
      "id": "b3f1...",
      "source_text": "Hello, how are you?",
      "translated_text": "नमस्ते, आप कैसे हैं?",
      "source_language": "auto",
      "target_language": "hi",
      "detected_language": "en",
      "created_at": "2026-07-03T10:00:05.123456+00:00"
    }
  ]
}
```

---

## 5. Importing into Postman quickly

If you don't want to create requests by hand, you can create a Postman
Collection yourself in ~2 minutes:

1. Open Postman → **New → Collection** → name it `Translator API`.
2. Add 4 requests using the method/URL/body combinations above.
3. Optionally set a collection-level variable `base_url = http://localhost:5000`
   and use `{{base_url}}/translate` etc. in each request, so you only need
   to change one place if the port changes.

---

## 6. Common issues

| Symptom | Likely cause |
|---|---|
| Connection refused | Server isn't running — run `python app.py` first |
| First `/translate` call is slow | Argos Translate is downloading the language model (one-time, needs internet) |
| `500` on `/translate` | Check the terminal running `python app.py` for the logged stack trace |
| CORS error (only relevant once the frontend is running) | Confirm `flask-cors` is installed and the server was restarted after install |
