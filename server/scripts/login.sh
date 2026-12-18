#!/usr/bin/env bash
# Bejelentkezés curllel (tesztekhez). Használat:
# bash scripts/login.sh <E-MAIL CÍM>
# bash scripts/login.sh teszt@pelda.hu  → süti: .cookies/bela.txt
# bash scripts/login.sh yoda@pelda.hu   → süti: .cookies/yoda.txt
EMAIL="$1"
JAR="${2:-.cookies/bela.txt}"
API="http://localhost:3100/api/auth"
mkdir -p "$(dirname "$JAR")"

if [ -z "$EMAIL" ]; then echo "Használat: bash scripts/login.sh <email> [sütifájl]"; exit 1; fi

curl -s -X POST -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\"}" -w "Kódkérés → %{http_code}\n" "$API/otp/request"
read -r -p "A kód a szerver konzolján (6 számjegy): " CODE
CODE="$(echo "$CODE" | tr -cd '0-9')"
curl -s -c "$JAR" -X POST -H 'Content-Type: application/json' -d "{\"email\":\"$EMAIL\",\"code\":\"$CODE\"}" -w " → %{http_code}\n" "$API/otp/verify"
