const mongoose = require("mongoose");

const gameSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true },
    secretNumber: { type: Number, required: true },
    guesses: { type: [Number], default: [] },
    turnsLeft: { type: Number, default: 10 },
    status: {
      type: String,
      enum: ["active", "won", "lost"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Game", gameSchema);
