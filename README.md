# 🎯 Guess The Number — MERN Stack

A full-stack number guessing game built with **MongoDB · Express · React · Node.js**.

---

## Project Structure

```
guess-the-number/
├── client/                  # React frontend (CRA)
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── App.jsx          # Game UI + API calls
│       └── index.js         # React entry point
│
├── server/                  # Express + MongoDB backend
│   ├── models/
│   │   └── Game.js          # Mongoose schema
│   ├── routes/
│   │   └── game.js          # REST API routes
│   ├── index.js             # Server entry point
│   ├── .env                 # Environment variables
│   └── package.json
│
├── package.json             # Root scripts (concurrently)
└── README.md
```

---

## Prerequisites

- **Node.js** v18+
- **MongoDB** running locally on port 27017 (or a MongoDB Atlas URI)

---

## Setup & Run

### 1. Install dependencies

```bash
# From the project root
npm install          # installs concurrently + nodemon
npm run install:all  # installs server and client deps
```

### 2. Configure environment

Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/guessthenumber
```

To use **MongoDB Atlas**, replace `MONGO_URI` with your Atlas connection string.

### 3. Start both servers

```bash
npm run dev
```

This runs:
- **Backend** on `http://localhost:5000` (with nodemon hot-reload)
- **Frontend** on `http://localhost:3000` (React dev server, proxied to backend)

---

## API Reference

| Method | Endpoint          | Body                         | Description          |
|--------|-------------------|------------------------------|----------------------|
| POST   | `/api/game/new`   | —                            | Start a new game     |
| POST   | `/api/game/guess` | `{ sessionId, guess: 42 }`   | Submit a guess       |

### `POST /api/game/new` — Response
```json
{
  "sessionId": "uuid-v4-string",
  "turnsLeft": 10
}
```

### `POST /api/game/guess` — Response
```json
{
  "outcome": "wrong",          // "correct" | "wrong" | "lost"
  "message": "❌ Wrong! Your guess was too low.",
  "hint": "too low",           // "too low" | "too high" | null
  "guesses": [34, 55],
  "turnsLeft": 8,
  "status": "active"           // "active" | "won" | "lost"
}
```

---

## How It Works

1. **New Game** — Server generates a random number (1–100), stores it in MongoDB under a UUID session, and returns the session ID to the client.
2. **Guess** — Client sends `{ sessionId, guess }` to the server. Server looks up the game, evaluates the guess, updates state in MongoDB, and returns the result.
3. **No DB** — If MongoDB is unavailable, the server falls back to an in-memory store so the game still works.
4. **Play Again** — Client calls `/api/game/new`, wiping all local state and creating a fresh session.

---

## Tech Stack

| Layer    | Technology                |
|----------|---------------------------|
| Database | MongoDB + Mongoose ODM    |
| Backend  | Node.js + Express         |
| Frontend | React 18 (Create React App)|
| Styling  | CSS-in-JS (no extra deps) |
| Dev      | nodemon + concurrently    |
