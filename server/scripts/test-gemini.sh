#!/usr/bin/env bash
# A Gemini-kulcs és a modell kipróbálása. Futtatás a server mappában: bash scripts/test-gemini.sh
set -a; . ./.env; set +a

curl -s "https://generativelanguage.googleapis.com/v1beta/models/$GEMINI_MODEL:generateContent" \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  -H 'Content-Type: application/json' \
  -d @- <<'JSON'
{
  "contents": [{ "parts": [{ "text": "Ország-város játék, magyar nyelv. Döntsd el mindegyikről, hogy létező, a kategóriába illő szó-e. Válaszok: [{\"id\":0,\"category\":\"country\",\"answer\":\"litvánia\"},{\"id\":1,\"category\":\"country\",\"answer\":\"litvánial\"},{\"id\":2,\"category\":\"city\",\"answer\":\"nagykanizsa\"},{\"id\":3,\"category\":\"animal\",\"answer\":\"gyxyz\"}]" }] }],
  "generationConfig": {
    "responseMimeType": "application/json",
    "responseJsonSchema": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": { "id": { "type": "integer" }, "valid": { "type": "boolean" } },
        "required": ["id", "valid"]
      }
    }
  }
}
JSON
echo
