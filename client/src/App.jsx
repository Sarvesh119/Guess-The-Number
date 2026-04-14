import React, { useState, useEffect, useRef } from "react";

const API = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL}/api/game`
  : "http://localhost:5000/api/game";

const css = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #0a0a0f;
    --panel: #12121a;
    --border: #2a2a3a;
    --accent: #e8ff47;
    --accent2: #ff4f6e;
    --accent3: #47c8ff;
    --text: #e8e8f0;
    --muted: #5a5a7a;
    --font-display: 'Bebas Neue', sans-serif;
    --font-mono: 'IBM Plex Mono', monospace;
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: var(--font-mono);
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background-image:
      radial-gradient(ellipse at 20% 50%, rgba(232,255,71,0.04) 0%, transparent 60%),
      radial-gradient(ellipse at 80% 20%, rgba(71,200,255,0.04) 0%, transparent 60%);
  }

  .container {
    width: 100%;
    max-width: 520px;
    padding: 2rem 1.5rem;
  }

  .header {
    margin-bottom: 2.5rem;
    text-align: center;
  }
  .header h1 {
    font-family: var(--font-display);
    font-size: clamp(3rem, 10vw, 5rem);
    letter-spacing: 0.04em;
    line-height: 1;
    color: var(--accent);
    text-shadow: 0 0 40px rgba(232,255,71,0.3);
  }
  .header p {
    color: var(--muted);
    font-size: 0.75rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    margin-top: 0.5rem;
  }

  .card {
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 2px;
    padding: 1.75rem;
    margin-bottom: 1rem;
    position: relative;
    overflow: hidden;
  }
  .card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, var(--accent), transparent);
  }

  /* Turns meter */
  .turns-row {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-bottom: 1.25rem;
  }
  .turns-label {
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--muted);
    white-space: nowrap;
  }
  .turns-pips {
    display: flex;
    gap: 5px;
    flex: 1;
  }
  .pip {
    flex: 1;
    height: 6px;
    border-radius: 1px;
    background: var(--border);
    transition: background 0.3s, transform 0.2s;
  }
  .pip.active { background: var(--accent); }
  .pip.used { background: var(--accent2); transform: scaleY(0.6); }

  /* Input */
  .guess-form {
    display: flex;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  .guess-input {
    flex: 1;
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 2px;
    color: var(--text);
    font-family: var(--font-mono);
    font-size: 1.5rem;
    padding: 0.6rem 1rem;
    outline: none;
    transition: border-color 0.2s;
    text-align: center;
  }
  .guess-input:focus { border-color: var(--accent); }
  .guess-input:disabled { opacity: 0.4; cursor: not-allowed; }

  .btn {
    background: var(--accent);
    color: #0a0a0f;
    border: none;
    border-radius: 2px;
    font-family: var(--font-display);
    font-size: 1.1rem;
    letter-spacing: 0.08em;
    padding: 0 1.5rem;
    cursor: pointer;
    transition: opacity 0.15s, transform 0.1s;
  }
  .btn:hover:not(:disabled) { opacity: 0.85; transform: translateY(-1px); }
  .btn:active:not(:disabled) { transform: translateY(0); }
  .btn:disabled { opacity: 0.3; cursor: not-allowed; }
  .btn.secondary {
    background: transparent;
    color: var(--accent);
    border: 1px solid var(--accent);
    padding: 0.8rem 2rem;
    font-size: 1.2rem;
    width: 100%;
    margin-top: 0.5rem;
  }

  /* Message */
  .message {
    font-size: 0.85rem;
    padding: 0.75rem 1rem;
    border-radius: 2px;
    border-left: 3px solid;
    margin-bottom: 1rem;
    min-height: 2.5rem;
    animation: slideIn 0.25s ease;
  }
  @keyframes slideIn {
    from { opacity: 0; transform: translateX(-8px); }
    to { opacity: 1; transform: translateX(0); }
  }
  .message.correct {
    border-color: var(--accent);
    background: rgba(232,255,71,0.07);
    color: var(--accent);
  }
  .message.wrong {
    border-color: var(--accent2);
    background: rgba(255,79,110,0.07);
    color: var(--accent2);
  }
  .message.low {
    border-color: var(--accent3);
    background: rgba(71,200,255,0.07);
    color: var(--accent3);
  }
  .message.lost {
    border-color: var(--accent2);
    background: rgba(255,79,110,0.1);
    color: var(--accent2);
  }
  .message.info {
    border-color: var(--muted);
    background: transparent;
    color: var(--muted);
  }

  /* Previous guesses */
  .guesses-section { margin-top: 0.5rem; }
  .guesses-label {
    font-size: 0.65rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 0.75rem;
  }
  .guesses-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .guess-chip {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 2px;
    padding: 0.35rem 0.75rem;
    font-size: 0.9rem;
    animation: popIn 0.2s ease;
  }
  .guess-chip.high { border-color: var(--accent2); color: var(--accent2); }
  .guess-chip.low  { border-color: var(--accent3); color: var(--accent3); }
  .guess-chip.correct { border-color: var(--accent); color: var(--accent); }
  @keyframes popIn {
    from { opacity: 0; transform: scale(0.8); }
    to   { opacity: 1; transform: scale(1); }
  }

  .start-screen {
    text-align: center;
    padding: 1rem 0;
  }
  .start-screen p {
    color: var(--muted);
    font-size: 0.8rem;
    letter-spacing: 0.1em;
    margin-bottom: 1.5rem;
    line-height: 1.7;
  }

  .loading {
    text-align: center;
    color: var(--muted);
    font-size: 0.8rem;
    letter-spacing: 0.15em;
    padding: 2rem;
    animation: pulse 1.2s ease-in-out infinite;
  }
  @keyframes pulse {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 1; }
  }

  .error-msg {
    color: var(--accent2);
    font-size: 0.75rem;
    text-align: center;
    margin-top: 0.5rem;
  }
`;

export default function App() {
  const [phase, setPhase] = useState("start"); // start | loading | playing | over
  const [sessionId, setSessionId] = useState(null);
  const [turnsLeft, setTurnsLeft] = useState(10);
  const [guesses, setGuesses] = useState([]);
  const [guessInput, setGuessInput] = useState("");
  const [message, setMessage] = useState(null); // { text, type }
  const [status, setStatus] = useState("active");
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (phase === "playing" && inputRef.current) inputRef.current.focus();
  }, [phase]);

  async function startGame() {
    setPhase("loading");
    setError("");
    try {
      const res = await fetch(`${API}/new`, { method: "POST" });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSessionId(data.sessionId);
      setTurnsLeft(data.turnsLeft);
      setGuesses([]);
      setGuessInput("");
      setMessage({ text: "I'm thinking of a number between 1 and 100…", type: "info" });
      setStatus("active");
      setPhase("playing");
    } catch (e) {
      setError(e.message || "Could not connect to server.");
      setPhase("start");
    }
  }

  async function submitGuess() {
    const num = parseInt(guessInput, 10);
    if (isNaN(num) || num < 1 || num > 100) {
      setError("Enter a number between 1 and 100.");
      return;
    }
    setError("");
    setSubmitLoading(true);
    try {
      const res = await fetch(`${API}/guess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, guess: num }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      setGuesses(data.guesses);
      setTurnsLeft(data.turnsLeft);
      setStatus(data.status);

      let msgType = "info";
      if (data.outcome === "correct") msgType = "correct";
      else if (data.outcome === "lost") msgType = "lost";
      else if (data.hint === "too high") msgType = "wrong";
      else if (data.hint === "too low") msgType = "low";

      setMessage({ text: data.message, type: msgType });
      setGuessInput("");

      if (data.status !== "active") setPhase("over");
    } catch (e) {
      setError(e.message || "Server error.");
    } finally {
      setSubmitLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter") submitGuess();
  }

  // Determine chip colour based on the secret (we don't know it, so use current hint)
  function chipClass(g) {
    // Last guess chip reflects current hint; past ones stay neutral unless won
    if (status === "won" && g === guesses[guesses.length - 1]) return "correct";
    return "";
  }

  const pips = Array.from({ length: 10 }, (_, i) => {
    const used = 10 - turnsLeft;
    if (i < used) return "used";
    return "active";
  });

  return (
    <>
      <style>{css}</style>
      <div className="container">
        <div className="header">
          <h1>GUESS</h1>
          <p>Number guessing · 1 to 100 · 10 turns</p>
        </div>

        {phase === "start" && (
          <div className="card">
            <div className="start-screen">
              <p>
                I'll pick a secret number between&nbsp;1 and&nbsp;100.<br />
                You have 10 turns to figure it out.<br />
                After each guess I'll tell you if you're too high or too low.
              </p>
              <button className="btn secondary" onClick={startGame}>
                Start Game
              </button>
              {error && <p className="error-msg">{error}</p>}
            </div>
          </div>
        )}

        {phase === "loading" && (
          <div className="card">
            <div className="loading">PICKING A NUMBER…</div>
          </div>
        )}

        {(phase === "playing" || phase === "over") && (
          <>
            <div className="card">
              {/* Turns meter */}
              <div className="turns-row">
                <span className="turns-label">Turns left</span>
                <div className="turns-pips">
                  {pips.map((cls, i) => (
                    <div key={i} className={`pip ${cls}`} />
                  ))}
                </div>
                <span className="turns-label">{turnsLeft}</span>
              </div>

              {/* Message */}
              {message && (
                <div className={`message ${message.type}`}>{message.text}</div>
              )}

              {/* Input */}
              <div className="guess-form">
                <input
                  ref={inputRef}
                  className="guess-input"
                  type="number"
                  min={1}
                  max={100}
                  value={guessInput}
                  onChange={(e) => { setGuessInput(e.target.value); setError(""); }}
                  onKeyDown={handleKey}
                  disabled={phase === "over" || submitLoading}
                  placeholder="?"
                />
                <button
                  className="btn"
                  onClick={submitGuess}
                  disabled={phase === "over" || submitLoading}
                >
                  {submitLoading ? "…" : "Guess"}
                </button>
              </div>

              {error && <p className="error-msg">{error}</p>}

              {/* Previous guesses */}
              {guesses.length > 0 && (
                <div className="guesses-section">
                  <div className="guesses-label">Previous guesses</div>
                  <div className="guesses-grid">
                    {guesses.map((g, i) => (
                      <div
                        key={i}
                        className={`guess-chip ${chipClass(g)}`}
                      >
                        {g}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {phase === "over" && (
              <div className="card">
                <button className="btn secondary" onClick={startGame}>
                  Play Again
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
