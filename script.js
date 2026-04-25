const board = document.getElementById("board");
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetButton = document.getElementById("reset");
const playerScoreElement = document.getElementById("player-score");
const aiScoreElement = document.getElementById("ai-score");
const modeSelection = document.getElementById("mode-selection");
const beatableAIButton = document.getElementById("beatable-ai");
const unbeatableAIButton = document.getElementById("unbeatable-ai");
const twoPlayerButton = document.getElementById("two-player");
const backToHomeButton = document.getElementById("back-to-home");
const scoreElement = document.getElementById("score");
const customization = document.getElementById("customization");
const customizeMarksButton = document.getElementById("customize-marks");
const saveMarksButton = document.getElementById("save-marks");
const xMarkInput = document.getElementById("x-mark");
const oMarkInput = document.getElementById("o-mark");

let currentPlayer = "X";
let gameActive = true;
let gameState = ["", "", "", "", "", "", "", "", ""];
let playerScore = 0;
let aiScore = 0;
let gameMode = null; // null, 'beatable-ai', 'unbeatable-ai', 'two-player'
let xMark = "X";
let oMark = "O";

const winningConditions = [
  [0, 1, 2], // Top row
  [3, 4, 5], // Middle row
  [6, 7, 8], // Bottom row
  [0, 3, 6], // Left column
  [1, 4, 7], // Middle column
  [2, 5, 8], // Right column
  [0, 4, 8], // Diagonal
  [2, 4, 6], // Diagonal
];

// Initialize game
function initializeGame(mode) {
  gameMode = mode;
  modeSelection.classList.add("hide");
  customization.classList.add("hide");
  board.classList.remove("hide");
  resetButton.classList.remove("hide");
  backToHomeButton.classList.remove("hide");
  scoreElement.classList.remove("hide");
  statusText.classList.remove("hide");
  resetGame();
}

// Handle cell click
function handleCellClick(event) {
  const clickedCell = event.target;
  const clickedCellIndex = parseInt(clickedCell.getAttribute("data-index"));

  if (gameState[clickedCellIndex] !== "" || !gameActive) {
    return;
  }

  gameState[clickedCellIndex] = currentPlayer;
  updateCellContent(clickedCell, currentPlayer);
  clickedCell.classList.add(currentPlayer.toLowerCase());

  if (checkForWinner()) {
    celebrateWin(); // Confetti animation
    highlightWinningLine(winningConditions.find(condition =>
      condition.every(index => gameState[index] === currentPlayer)
    ));
    if (currentPlayer === "X") {
      playerScore++;
      playerScoreElement.textContent = playerScore;
      statusText.textContent = "Player X wins!";
    } else {
      aiScore++;
      aiScoreElement.textContent = aiScore;
      statusText.textContent = gameMode === "two-player" ? "Player O wins!" : "AI wins!";
    }
    gameActive = false;
    return;
  }

  if (!gameState.includes("")) {
    statusText.textContent = "It's a draw!";
    gameActive = false;
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  statusText.textContent = gameMode === "two-player" ? `It's ${currentPlayer}'s turn` : "AI is thinking...";

  if (gameMode !== "two-player" && currentPlayer === "O") {
    setTimeout(() => {
      aiMove();
    }, 500);
  }
}

// AI move with a chance to make a random mistake (Beatable AI)
function aiMove() {
  let bestMove;

  if (gameMode === "beatable-ai" && Math.random() < 0.1) { // 10% chance for random move
    const availableMoves = gameState
      .map((val, idx) => (val === "" ? idx : null))
      .filter((val) => val !== null);
    bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
  } else {
    // Otherwise, use Minimax to find the best move 
    // Minimax used for unbeatable ai
    bestMove = minimax(gameState, "O").index;
  }

  gameState[bestMove] = "O";
  updateCellContent(cells[bestMove], "O");
  cells[bestMove].classList.add("o");

  if (checkForWinner()) {
    celebrateWin(); // Confetti animation
    highlightWinningLine(winningConditions.find(condition =>
      condition.every(index => gameState[index] === "O")
    ));
    aiScore++;
    aiScoreElement.textContent = aiScore;
    statusText.textContent = "AI wins!";
    gameActive = false;
    return;
  }

  if (!gameState.includes("")) {
    statusText.textContent = "It's a draw!";
    gameActive = false;
    return;
  }

  currentPlayer = "X";
  statusText.textContent = "It's your turn (X)";
}

// Minimax algorithm with Alpha-Beta Pruning
function minimax(board, player, alpha = -Infinity, beta = Infinity) {
  const availableMoves = board
    .map((val, idx) => (val === "" ? idx : null))
    .filter((val) => val !== null);

  if (checkWin(board, "X")) {
    return { score: -10 };
  } else if (checkWin(board, "O")) {
    return { score: 10 };
  } else if (availableMoves.length === 0) {
    return { score: 0 };
  }

  const moves = [];
  for (let move of availableMoves) {
    const newBoard = [...board];
    newBoard[move] = player;

    const result = minimax(newBoard, player === "O" ? "X" : "O", alpha, beta);
    moves.push({
      index: move,
      score: result.score,
    });

    // Alpha-Beta Pruning
    if (player === "O") {
      alpha = Math.max(alpha, result.score);
    } else {
      beta = Math.min(beta, result.score);
    }

    if (beta <= alpha) {
      break;
    }
  }

  let bestMove;
  if (player === "O") {
    let bestScore = -Infinity;
    for (let move of moves) {
      if (move.score > bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
  } else {
    let bestScore = Infinity;
    for (let move of moves) {
      if (move.score < bestScore) {
        bestScore = move.score;
        bestMove = move;
      }
    }
  }

  return bestMove;
}

// Check for a winner
function checkForWinner() {
  for (let condition of winningConditions) {
    const [a, b, c] = condition;
    if (
      gameState[a] !== "" &&
      gameState[a] === gameState[b] &&
      gameState[b] === gameState[c]
    ) {
      return true;
    }
  }
  return false;
}

// Check for a win in a specific board state
function checkWin(board, player) {
  for (let condition of winningConditions) {
    const [a, b, c] = condition;
    if (board[a] === player && board[b] === player && board[c] === player) {
      return true;
    }
  }
  return false;
}

// Reset the game
function resetGame() {
  gameState = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  currentPlayer = "X";
  statusText.textContent = gameMode === "two-player" ? "It's X's turn" : "It's your turn (X)";
  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o");
  });
  document.querySelectorAll(".winning-line").forEach(line => line.remove());
}

// Go back to home screen
function goBackToHome() {
  modeSelection.classList.remove("hide");
  customization.classList.add("hide");
  board.classList.add("hide");
  resetButton.classList.add("hide");
  backToHomeButton.classList.add("hide");
  scoreElement.classList.add("hide");
  statusText.classList.add("hide");
  resetGame();
}

// Celebrate win with confetti
function celebrateWin() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
  });
}

function highlightWinningLine(condition) {
  const [a, b, c] = condition;
  const cellA = cells[a]; // No need for getBoundingClientRect() yet
  const cellC = cells[c]; // No need for getBoundingClientRect() yet

  if (!cellA || !cellC) {
    console.error("Invalid cell indices:", condition);
    return; // Handle invalid indices
  }

  const cellARect = cellA.getBoundingClientRect(); // Get rects only when needed
  const cellCRect = cellC.getBoundingClientRect();

  const line = document.createElement("div");
  line.classList.add("winning-line");

  // Calculate center points for more accurate positioning
  const cellACenterX = cellARect.left + cellARect.width / 2;
  const cellACenterY = cellARect.top + cellARect.height / 2;
  const cellCCenterX = cellCRect.left + cellCRect.width / 2;
  const cellCCenterY = cellCRect.top + cellCRect.height / 2;

  const angle = Math.atan2(cellCCenterY - cellACenterY, cellCCenterX - cellACenterX);
  const length = Math.sqrt(
    Math.pow(cellCCenterX - cellACenterX, 2) + Math.pow(cellCCenterY - cellACenterY, 2)
  );

  line.style.width = `${length}px`;
  line.style.transformOrigin = "0 0"; // Set origin for rotation
  line.style.transform = `rotate(${angle}rad)`;
  line.style.position = "absolute"; // Important for positioning
  line.style.top = `${cellACenterY - line.offsetHeight / 2}px`; // Center vertically
  line.style.left = `${cellACenterX}px`; // Position left edge

  document.body.appendChild(line);

  // Optional: Add a fade-out effect or remove the line after a delay
  setTimeout(() => {
    line.style.opacity = 0; // Or line.remove() to completely remove it
    line.style.transition = "opacity 0.5s ease-in-out"; // Smooth fade
    setTimeout(() => {
      if (line.parentNode) { //Check if it's still in the DOM. Might have been removed already.
        line.parentNode.removeChild(line);
      }
    }, 500); // Match the transition duration
  }, 2000); // Show the line for 2 seconds
}

// Update cell content with custom marks
function updateCellContent(cell, player) {
  cell.textContent = player === "X" ? xMark : oMark;
}

// Customize marks
customizeMarksButton.addEventListener("click", () => {
  customization.classList.remove("hide");
});

saveMarksButton.addEventListener("click", () => {
  xMark = xMarkInput.value || "X";
  oMark = oMarkInput.value || "O";
  customization.classList.add("hide");
});

// Event listeners
cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
resetButton.addEventListener("click", resetGame);
beatableAIButton.addEventListener("click", () => initializeGame("beatable-ai"));
unbeatableAIButton.addEventListener("click", () => initializeGame("unbeatable-ai"));
twoPlayerButton.addEventListener("click", () => initializeGame("two-player"));
backToHomeButton.addEventListener("click", goBackToHome);
// Dark Mode Toggle
const darkModeToggle = document.getElementById("dark-mode-toggle");
const body = document.body;

// Check localStorage for theme preference
const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  body.setAttribute("data-theme", savedTheme);
  darkModeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";
}

// Toggle Dark Mode
darkModeToggle.addEventListener("click", () => {
  const isDark = body.getAttribute("data-theme") === "dark";
  body.setAttribute("data-theme", isDark ? "light" : "dark");
  darkModeToggle.textContent = isDark ? "🌙" : "☀️";
  localStorage.setItem("theme", isDark ? "light" : "dark");
});

// Initialize game
function initializeGame(mode) {
  gameMode = mode;
  modeSelection.classList.add("hide"); // Hide mode selection buttons
  customization.classList.add("hide");
  board.classList.remove("hide");
  resetButton.classList.remove("hide");
  backToHomeButton.classList.remove("hide");
  scoreElement.classList.remove("hide");
  statusText.classList.remove("hide");
  resetGame();
}

// Go back to home screen
function goBackToHome() {
  modeSelection.classList.remove("hide"); // Show mode selection buttons
  customization.classList.add("hide");
  board.classList.add("hide");
  resetButton.classList.add("hide");
  backToHomeButton.classList.add("hide");
  scoreElement.classList.add("hide");
  statusText.classList.add("hide");
  resetGame();
}

// Event listeners for mode selection buttons
beatableAIButton.addEventListener("click", () => initializeGame("beatable-ai"));
unbeatableAIButton.addEventListener("click", () => initializeGame("unbeatable-ai"));
twoPlayerButton.addEventListener("click", () => initializeGame("two-player"));

// Reset the game
function resetGame() {
  gameState = ["", "", "", "", "", "", "", "", ""];
  gameActive = true;
  currentPlayer = "X";
  playerScore = 0; // Reset Player X score
  aiScore = 0; // Reset AI score
  playerScoreElement.textContent = playerScore; // Update Player X score display
  aiScoreElement.textContent = aiScore; // Update AI score display
  statusText.textContent = gameMode === "two-player" ? "It's X's turn" : "It's your turn (X)";
  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o");
  });
  document.querySelectorAll(".winning-line").forEach(line => line.remove());
}

// Initialize game
function initializeGame(mode) {
  gameMode = mode;
  modeSelection.classList.add("hide"); // Hide mode selection buttons
  customization.classList.add("hide");
  board.classList.remove("hide");
  resetButton.classList.remove("hide");
  backToHomeButton.classList.remove("hide");
  scoreElement.classList.remove("hide");
  statusText.classList.remove("hide");
  resetGame();
}

// Go back to home screen
function goBackToHome() {
  modeSelection.classList.remove("hide"); // Show mode selection buttons
  customization.classList.add("hide");
  board.classList.add("hide");
  resetButton.classList.add("hide");
  backToHomeButton.classList.add("hide");
  scoreElement.classList.add("hide");
  statusText.classList.add("hide");
  resetGame();
}

// Event listeners
cells.forEach((cell) => cell.addEventListener("click", handleCellClick));
resetButton.addEventListener("click", resetGame);
beatableAIButton.addEventListener("click", () => initializeGame("beatable-ai"));
unbeatableAIButton.addEventListener("click", () => initializeGame("unbeatable-ai"));
twoPlayerButton.addEventListener("click", () => initializeGame("two-player"));
backToHomeButton.addEventListener("click", goBackToHome);