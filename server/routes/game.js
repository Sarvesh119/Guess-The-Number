const express = require("express");
const router = express.Router();
const { v4: uuidv4 } = require("uuid");
const Game = require("../models/Game");

// In-memory store as fallback when MongoDB is unavailable
const memStore = {};

// Helper: get game (DB or memory)
async function getGame(sessionId) {
  try {
    return await Game.findOne({ sessionId });
  } catch {
    return memStore[sessionId] || null;
  }
}

// Helper: save game (DB or memory)
async function saveGame(data) {
  try {
    const game = await Game.findOneAndUpdate(
      { sessionId: data.sessionId },
      data,
      { upsert: true, new: true }
    );
    return game;
  } catch {
    memStore[data.sessionId] = data;
    return data;
  }
}

// POST /api/game/new  — Start a new game
router.post("/new", async (req, res) => {
  try {
    const sessionId = uuidv4();
    const secretNumber = Math.floor(Math.random() * 100) + 1;

    const game = await saveGame({
      sessionId,
      secretNumber,
      guesses: [],
      turnsLeft: 10,
      status: "active",
    });

    res.json({ sessionId: game.sessionId, turnsLeft: game.turnsLeft });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/game/guess  — Submit a guess
router.post("/guess", async (req, res) => {
  const { sessionId, guess } = req.body;

  if (!sessionId || guess === undefined) {
    return res.status(400).json({ error: "sessionId and guess are required." });
  }

  const num = parseInt(guess, 10);
  if (isNaN(num) || num < 1 || num > 100) {
    return res.status(400).json({ error: "Guess must be a number between 1 and 100." });
  }

  try {
    let game = await getGame(sessionId);
    if (!game) return res.status(404).json({ error: "Game session not found." });
    if (game.status !== "active") {
      return res.status(400).json({ error: "Game is already over." });
    }

    // Record the guess
    game.guesses = [...(game.guesses || []), num];
    game.turnsLeft = game.turnsLeft - 1;

    let result;
    if (num === game.secretNumber) {
      game.status = "won";
      result = { outcome: "correct", message: "🎉 Correct! You guessed it!", hint: null };
    } else if (game.turnsLeft === 0) {
      game.status = "lost";
      result = {
        outcome: "lost",
        message: `💀 Game over! The number was ${game.secretNumber}.`,
        hint: null,
      };
    } else {
      const hint = num < game.secretNumber ? "too low" : "too high";
      result = {
        outcome: "wrong",
        message: `❌ Wrong! Your guess was ${hint}.`,
        hint,
      };
    }

    await saveGame(game);

    res.json({
      ...result,
      guesses: game.guesses,
      turnsLeft: game.turnsLeft,
      status: game.status,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
