# Ország-város

*[Magyar változat](README.md)*

A real-time multiplayer word game for the browser. A letter is drawn, and each player writes one word starting with it in seven categories: country, city, boy's name, girl's name, animal, plant, object. The server scores the answers, an AI model checks whether the words are real, and the room's host has the final say.

**Try it: [orszagvaros.feketebela.hu](https://orszagvaros.feketebela.hu)** – sign in with a code sent by email, no password needed. The interface is in Hungarian for now.

![Home page](docs/images/fooldal.jpg)

## Features

- **Rooms** joined by invite link or code, with a live player list
- **Real-time rounds:** the server draws the letter and every player sees it at once
- **Instant scoring**, followed by a background AI check the host can override
- **Room chat** in a floating, draggable window with an unread counter
- **Passwordless sign-in** with one-time email codes
- Works on phone, tablet and desktop, and can be added to the home screen

## Tech stack

| Layer | Tools |
|---|---|
| Client | Angular 22 (standalone components, signals), TypeScript, Bootstrap 5, SCSS, ngx-translate |
| Server | NestJS 12, TypeORM, Socket.IO, class-validator |
| Database | PostgreSQL with migrations |
| External services | Google Gemini (word checking), Resend (email) |
| Operations | Docker (multi-stage build), Railway |

## Architecture

```mermaid
flowchart LR
  B[Browser<br/>Angular] -- "HTTP /api" --> S[NestJS]
  B <-- "WebSocket" --> S
  S --> DB[(PostgreSQL)]
  S -- "unknown words" --> G[Gemini API]
  S -- "sign-in code" --> R[Resend]
```

Production runs as a single container: NestJS serves the compiled Angular app, the API and the WebSocket. That means one domain, no CORS setup, and a cookie that works everywhere.

## Design decisions

**The server is authoritative.** It decides the letter, whose turn it is, when a round ends and the score. Players other than the host receive only their own answers in the results.
→ [`rounds.service.ts`](server/src/rounds/rounds.service.ts)

**The game never waits for the AI.** Scores appear as soon as a round ends. Gemini checks the words in the background and the scores update when it finishes. If it is unavailable, play continues and the host decides.
→ [`ai.service.ts`](server/src/ai/ai.service.ts)

**AI cost is kept under control.** Each word is checked once and the verdict is stored per language and category. All unknown words go out in one request, and there is a daily limit.

**Hungarian letter rules.** Multi-character letters count as letters of their own, so "Csiga" is not a valid answer for "C".
→ [`scoring.service.ts`](server/src/rounds/scoring.service.ts)

**Security.**
- Only an HMAC-SHA256 hash of the sign-in code is stored. Codes last 10 minutes and allow 5 attempts.
- The JWT lives in an `httpOnly` cookie, out of reach of JavaScript. WebSocket connections verify the same token.
- Every endpoint is protected unless marked `@Public()`.
- The whole API is rate limited, sign-in more strictly.

**Swappable mailer.** The code depends on an abstract `Mailer` class. It prints to the terminal in development and sends through Resend in production, chosen by an environment variable.
→ [`mail.module.ts`](server/src/mail/mail.module.ts)

**Error codes instead of messages.** The server returns a code such as `NOT_YOUR_TURN` and the client supplies the text, which keeps translation in one place.

## Running locally

You need Node.js 24 and a PostgreSQL database.

```bash
git clone https://github.com/bblack57/orszagvaros-ng.git
cd orszagvaros-ng

# server – http://localhost:3100
cd server
npm install
cp .env.example .env        # database, OTP_SECRET, JWT_SECRET (at least 32 characters)
npm run migration:run
npm run dev

# client, in another terminal – http://localhost:4200
cd client
npm install
npm start
```

In development the sign-in code is printed in the server terminal. The game also runs without a Gemini key, just without the AI check.

## Folders

```
client/    Angular application
server/    NestJS API and WebSocket
docs/      plan, lessons and learning log (in Hungarian)
```

## Known limitations

- There are no meaningful automated tests yet. Scoring comes first, because it is pure logic with no external dependencies.
- It is built for a single server instance. Running more would need a shared Socket.IO backend such as the Redis adapter.
- Types shared by the client and server are kept in sync by hand.

## Roadmap

Summary after each full cycle, video chat, language switcher with English gameplay, Google sign-in and passkeys.

## How it was built

This is a rebuild of my earlier React + Express game, which I used to learn Angular and NestJS in practice.

### AI assistance

The whole project was built with AI assistance (Claude), one lesson at a time:

- we talked through the approach before each new feature, and the product and behaviour decisions were mine;
- the AI explained concepts, suggested code and steps, then reviewed my work;
- I added the code step by step and tested it, and we fixed the mistakes together;
- the visuals were also made with AI tools.

The decisions, mistakes and fixes can be followed in the [lessons](docs/lessons/) and the commit history.

**Béla Fekete** · [github.com/bblack57](https://github.com/bblack57)
