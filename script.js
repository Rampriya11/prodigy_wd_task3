const cells = document.querySelectorAll('.cell');
const currentPlayerDisplay = document.getElementById('currentPlayer');
const turnIndicator = document.getElementById('turnIndicator');
const gameOverModal = document.getElementById('gameOverModal');
const winnerText = document.getElementById('winnerText');
const resetBtn = document.getElementById('resetBtn');
const restartBtn = document.getElementById('restartBtn');
const modePvPBtn = document.getElementById('modePvP');
const modePvCBtn = document.getElementById('modePvC');

let currentPlayer = 'X';
let gameState = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let isPvC = false;
let computerPlayer = 'O';
let isComputerThinking = false;

const winningConditions = [
    [0, 1, 2], // Row 1
    [3, 4, 5], // Row 2
    [6, 7, 8], // Row 3
    [0, 3, 6], // Col 1
    [1, 4, 7], // Col 2
    [2, 5, 8], // Col 3
    [0, 4, 8], // Diag 1
    [2, 4, 6]  // Diag 2
];

modePvPBtn.addEventListener('click', () => setMode(false));
modePvCBtn.addEventListener('click', () => setMode(true));

function setMode(pvc) {
    if (isPvC === pvc) return;
    isPvC = pvc;
    modePvPBtn.classList.toggle('active', !isPvC);
    modePvCBtn.classList.toggle('active', isPvC);
    resetGame();
}

function handleCellClick(e) {
    if (!gameActive || isComputerThinking) {
        return;
    }

    const clickedCell = e.target;
    const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));

    if (gameState[clickedCellIndex] !== '') {
        return;
    }

    makeMove(clickedCellIndex, currentPlayer);
    
    if (gameActive && isPvC && currentPlayer === computerPlayer) {
        isComputerThinking = true;
        setTimeout(makeComputerMove, 600); // Wait 600ms for realism
    }
}

function makeMove(index, player) {
    gameState[index] = player;
    
    const cell = cells[index];
    cell.textContent = player;
    cell.classList.add(player.toLowerCase());

    checkWinOrDraw();
}

function makeComputerMove() {
    if (!gameActive) {
        isComputerThinking = false;
        return;
    }

    let bestMove = getBestMove();
    
    if (bestMove !== -1) {
        makeMove(bestMove, computerPlayer);
    }
    
    isComputerThinking = false;
}

function getBestMove() {
    // 1. Try to win
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState[a] === computerPlayer && gameState[b] === computerPlayer && gameState[c] === '') return c;
        if (gameState[a] === computerPlayer && gameState[c] === computerPlayer && gameState[b] === '') return b;
        if (gameState[b] === computerPlayer && gameState[c] === computerPlayer && gameState[a] === '') return a;
    }

    // 2. Try to block Player X
    const humanPlayer = computerPlayer === 'O' ? 'X' : 'O';
    for (let i = 0; i < winningConditions.length; i++) {
        const [a, b, c] = winningConditions[i];
        if (gameState[a] === humanPlayer && gameState[b] === humanPlayer && gameState[c] === '') return c;
        if (gameState[a] === humanPlayer && gameState[c] === humanPlayer && gameState[b] === '') return b;
        if (gameState[b] === humanPlayer && gameState[c] === humanPlayer && gameState[a] === '') return a;
    }

    // 3. Take the center if available
    if (gameState[4] === '') return 4;

    // 4. Take a random available corner
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(idx => gameState[idx] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // 5. Take any random empty cell
    const emptyCells = gameState.map((val, idx) => val === '' ? idx : null).filter(val => val !== null);
    if (emptyCells.length > 0) {
        return emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    return -1;
}

function checkWinOrDraw() {
    let roundWon = false;
    let winningCells = [];

    for (let i = 0; i < winningConditions.length; i++) {
        const winCondition = winningConditions[i];
        let a = gameState[winCondition[0]];
        let b = gameState[winCondition[1]];
        let c = gameState[winCondition[2]];

        if (a === '' || b === '' || c === '') {
            continue;
        }

        if (a === b && b === c) {
            roundWon = true;
            winningCells = winCondition;
            break;
        }
    }

    if (roundWon) {
        endGame(false, winningCells);
        return;
    }

    let roundDraw = !gameState.includes('');
    if (roundDraw) {
        endGame(true);
        return;
    }

    // Change turn if game continues
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updateTurnIndicator();
}

function updateTurnIndicator() {
    currentPlayerDisplay.textContent = currentPlayer;
    const span = turnIndicator.querySelector('span');
    if (currentPlayer === 'O') {
        span.classList.add('o-turn');
    } else {
        span.classList.remove('o-turn');
    }
}

function endGame(draw, winCells = []) {
    gameActive = false;
    
    if (draw) {
        winnerText.textContent = "It's a Draw!";
        winnerText.className = 'draw';
    } else {
        if (isPvC && currentPlayer === computerPlayer) {
            winnerText.textContent = "Computer Wins!";
        } else if (isPvC && currentPlayer !== computerPlayer) {
            winnerText.textContent = "You Win!";
        } else {
            winnerText.textContent = `Player ${currentPlayer} Wins!`;
        }
        winnerText.className = currentPlayer === 'X' ? 'x-win' : 'o-win';
        
        // Highlight winning cells
        winCells.forEach(index => {
            cells[index].classList.add('win');
        });
    }

    // Small delay to let the user see the winning line before showing modal
    setTimeout(() => {
        gameOverModal.classList.add('show');
    }, 800);
}

function resetGame() {
    currentPlayer = 'X';
    gameState = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    isComputerThinking = false;
    
    updateTurnIndicator();
    
    gameOverModal.classList.remove('show');
    
    cells.forEach(cell => {
        cell.textContent = '';
        cell.classList.remove('x', 'o', 'win');
    });
}

// Event Listeners
cells.forEach(cell => cell.addEventListener('click', handleCellClick));
resetBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('click', resetGame);
