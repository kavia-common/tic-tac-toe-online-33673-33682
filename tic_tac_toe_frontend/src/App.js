import React, { useState } from "react";
import "./App.css";

// Theme color variables as per requirements
const COLORS = {
  primary: "#1976d2",   // main blue for board/highlight
  accent: "#388e3c",    // green for X winner
  secondary: "#03a9f4", // secondary blue for O winner/buttons
  lightBg: "#ffffff",
  border: "#e0e3ea",
};

const MODES = {
  HUMAN: "Two Players",
  CPU: "Play vs Computer",
};

const EMPTY_BOARD = Array(9).fill(null);

function getNextPlayer(board) {
  const moves = board.filter(Boolean).length;
  return moves % 2 === 0 ? "X" : "O";
}

function calculateWinner(board) {
  // Winning line indexes
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6],            // diagonals
  ];
  for (let [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      // Return winner and winning line
      return { winner: board[a], line: [a, b, c] };
    }
  }
  return null;
}

function isDraw(board) {
  return board.every(Boolean) && !calculateWinner(board);
}

// Simple Computer AI - chooses random empty spot
function cpuMove(board) {
  const empties = board
    .map((cell, idx) => (cell ? null : idx))
    .filter((x) => x !== null);
  if (empties.length === 0) return null;
  return empties[Math.floor(Math.random() * empties.length)];
}

// Score calculation helpers
function getInitialScores() {
  return { X: 0, O: 0, Draws: 0 };
}

// PUBLIC_INTERFACE
function App() {
  const [mode, setMode] = useState(MODES.HUMAN);
  const [board, setBoard] = useState([...EMPTY_BOARD]);
  const [scores, setScores] = useState(getInitialScores());
  const [gameOver, setGameOver] = useState(false);
  const [winnerInfo, setWinnerInfo] = useState(null);
  const [startingPlayer, setStartingPlayer] = useState("X"); // To alternate

  // Handles placing a move
  function handleCellClick(idx) {
    if (board[idx] || gameOver) return;

    const nextPlayer = getNextPlayer(board);
    if (mode === MODES.CPU && nextPlayer === "O") return; // Block user clicking O spot

    const updatedBoard = [...board];
    updatedBoard[idx] = nextPlayer;

    finishTurn(updatedBoard, nextPlayer);
  }

  // Handles CPU turn
  React.useEffect(() => {
    if (mode !== MODES.CPU || gameOver) return;

    const nextPlayer = getNextPlayer(board);
    if (nextPlayer !== "O") return;

    // Delay for realism
    const cpuTimeout = setTimeout(() => {
      const move = cpuMove(board);
      if (move !== null) {
        const updatedBoard = [...board];
        updatedBoard[move] = "O";
        finishTurn(updatedBoard, "O");
      }
    }, 500);

    return () => clearTimeout(cpuTimeout);
    // eslint-disable-next-line
  }, [board, mode, gameOver]);

  function finishTurn(newBoard, justPlayed) {
    setBoard(newBoard);
    const winnerObj = calculateWinner(newBoard);
    if (winnerObj) {
      setGameOver(true);
      setWinnerInfo(winnerObj);
      setScores(prev => ({
        ...prev,
        [winnerObj.winner]: prev[winnerObj.winner] + 1,
      }));
    } else if (isDraw(newBoard)) {
      setGameOver(true);
      setWinnerInfo(null);
      setScores(prev => ({
        ...prev,
        Draws: prev.Draws + 1,
      }));
    }
  }

  // PUBLIC_INTERFACE
  function handleModeChange(newMode) {
    setMode(newMode);
    resetGame(newMode, false);
  }

  // PUBLIC_INTERFACE
  function resetGame(newMode = mode, alternate = true) {
    // Alternate starting player if not manual mode switch
    let nextStarter = startingPlayer;
    if (alternate) {
      nextStarter = startingPlayer === "X" ? "O" : "X";
      setStartingPlayer(nextStarter);
    }
    setBoard(Array(9).fill(null));
    setGameOver(false);
    setWinnerInfo(null);
    // In CPU mode, if new game and O starts, let computer go first
    if (newMode === MODES.CPU && nextStarter === "O") {
      // Small delay for realism
      setTimeout(() => {
        const move = cpuMove(Array(9).fill(null));
        const updated = Array(9).fill(null);
        if (move !== null) {
          updated[move] = "O";
          finishTurn(updated, "O");
        }
      }, 400);
    }
  }

  // PUBLIC_INTERFACE
  function handleResetScores() {
    setScores(getInitialScores());
    resetGame(mode, false);
    setStartingPlayer("X");
  }

  // Determines color for cell (winner highlighting)
  function getCellStyle(idx) {
    if (winnerInfo && winnerInfo.line.includes(idx)) {
      return {
        color: winnerInfo.winner === "X" ? COLORS.accent : COLORS.secondary,
        fontWeight: 700,
        background: "#f3fbf4",
        boxShadow: `0 0 8px 0 ${winnerInfo.winner === "X" ? COLORS.accent : COLORS.secondary}33`
      };
    }
    return {};
  }

  // Render helpers
  const turn = gameOver
    ? ""
    : `Turn: ${getNextPlayer(board)}${mode === MODES.CPU && getNextPlayer(board) === "O" ? " (CPU)" : ""}`;

  const gameStatus = gameOver
    ? winnerInfo
      ? `Winner: ${winnerInfo.winner} ${mode === MODES.CPU && winnerInfo.winner === "O" ? "(CPU)" : ""}`
      : "Draw!"
    : "";

  // PUBLIC_INTERFACE
  return (
    <div
      className="App"
      style={{
        minHeight: "100vh",
        background: COLORS.lightBg,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >

      <div className="ttt-container">
        {/* Title & Mode Controls */}
        <div className="ttt-panel panel-top">
          <h1 className="ttt-title" style={{ color: COLORS.primary, marginBottom: 0 }}>
            Tic Tac Toe
          </h1>
          <div className="ttt-mode-controls">
            <button
              className={`ttt-mode-btn${mode === MODES.HUMAN ? " active" : ""}`}
              style={{
                background: mode === MODES.HUMAN ? COLORS.primary : "#fff",
                color: mode === MODES.HUMAN ? "#fff" : COLORS.primary,
                border: `2px solid ${COLORS.primary}`,
              }}
              onClick={() => handleModeChange(MODES.HUMAN)}
              aria-pressed={mode === MODES.HUMAN}
            >
              2 Players
            </button>
            <button
              className={`ttt-mode-btn${mode === MODES.CPU ? " active" : ""}`}
              style={{
                background: mode === MODES.CPU ? COLORS.primary : "#fff",
                color: mode === MODES.CPU ? "#fff" : COLORS.primary,
                border: `2px solid ${COLORS.primary}`,
                marginLeft: 12,
              }}
              onClick={() => handleModeChange(MODES.CPU)}
              aria-pressed={mode === MODES.CPU}
            >
              vs Computer
            </button>
          </div>
        </div>

        {/* Scoreboard */}
        <div className="ttt-scoreboard">
          <div className="ttt-score" style={{ color: COLORS.accent }}>
            X: {scores.X}
          </div>
          <div className="ttt-score" style={{ color: COLORS.primary }}>
            Draw: {scores.Draws}
          </div>
          <div className="ttt-score" style={{ color: COLORS.secondary }}>
            O: {scores.O}
          </div>
        </div>

        {/* Board */}
        <div
          className="ttt-board"
          style={{
            background: "#fafcff",
            border: `3px solid ${COLORS.border}`,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "repeat(3, 1fr)",
            gap: "8px",
            maxWidth: 330,
            width: "90vw",
            aspectRatio: "1/1",
            margin: "auto",
            borderRadius: 14,
            boxShadow: "0 2px 16px 0 #1976d210",
            position: "relative",
          }}
        >
          {board.map((cell, idx) => (
            <button
              key={idx}
              className="ttt-cell"
              style={{
                ...getCellStyle(idx),
                border: `1.5px solid ${COLORS.primary}44`,
                borderRadius: 12,
                background: "#fff",
                fontSize: "clamp(2.2rem, 5vw, 2.7rem)",
                height: "100%",
                width: "100%",
                cursor: board[idx] || gameOver ? "default" : "pointer",
                transition: "background 0.2s, color 0.2s, box-shadow 0.2s",
                outline: "none",
                userSelect: "none",
              }}
              onClick={() => handleCellClick(idx)}
              aria-label={`Cell ${Math.floor(idx/3)+1},${(idx%3)+1}`}
              disabled={!!board[idx] || gameOver}
              tabIndex={0}
            >
              {cell}
            </button>
          ))}
        </div>

        {/* Status and controls (below board) */}
        <div className="ttt-panel panel-bottom">
          <div className="ttt-info" style={{ fontWeight: 500, margin: "10px 0" }}>
            {!gameOver &&
              <span style={{ color: getNextPlayer(board) === "X" ? COLORS.accent : COLORS.secondary }}>
                {turn}
              </span>
            }
            {gameOver &&
              <span style={{ color: winnerInfo
                ? (winnerInfo.winner === "X" ? COLORS.accent : COLORS.secondary)
                : COLORS.primary,
              }}>
                {gameStatus}
              </span>
            }
          </div>
          <div className="ttt-controls">
            <button
              onClick={() => resetGame(mode)}
              className="ttt-action-btn"
              style={{
                background: COLORS.secondary,
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "10px 22px",
                fontWeight: 500,
                fontSize: "1rem",
                boxShadow: "0 2px 8px 0 #03a9f411",
                marginRight: 10,
                marginTop: "3px",
              }}
            >
              {gameOver ? "Play Again" : "Restart"}
            </button>
            <button
              onClick={handleResetScores}
              className="ttt-action-btn"
              style={{
                background: "#fff",
                color: COLORS.primary,
                border: `1.5px solid ${COLORS.primary}`,
                borderRadius: 8,
                padding: "10px 22px",
                fontWeight: 500,
                fontSize: "1rem",
                boxShadow: "0 2px 8px 0 #1976d210",
                marginLeft: 4,
                marginTop: "3px"
              }}
            >
              Reset Scores
            </button>
          </div>
        </div>
      </div>

      <footer className="ttt-footer">
        <span style={{ color: "#cad2e3", fontSize: 13 }}>by KAVIA · React Minimal Tic Tac Toe · {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}

export default App;
