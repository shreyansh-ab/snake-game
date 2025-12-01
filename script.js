// Get the game board element
const board = document.querySelector('.board');
const blockSize = 50;

// Calculate how many blocks fit in the board
const cols = Math.floor(board.clientWidth / blockSize);
const rows = Math.floor(board.clientHeight / blockSize);

// Game variables
let direction = "up";
let gameInterval = null;
let isPlaying = false;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let seconds = 0;
let timerInterval = null;

// Show high score when page loads
document.getElementById('high-score').innerText = highScore;

// Snake starting position
const snake = [
    { x: 5, y: 5 },
    { x: 5, y: 6 },
    { x: 5, y: 7 }
];

// Food position
let food = { x: 0, y: 0 };

// Store all grid blocks
const blocks = {};

// Create the game grid
for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
        const block = document.createElement("div");
        block.classList.add("block");
        block.style.width = blockSize + "px";
        block.style.height = blockSize + "px";
        board.appendChild(block);
        blocks[`${y}-${x}`] = block;
    }
}

// Draw the snake on the board
function drawSnake() {
    snake.forEach(part => {
        if (blocks[`${part.y}-${part.x}`]) {
            blocks[`${part.y}-${part.x}`].classList.add("fill");
        }
    });
}

// Place food at random position (not on snake)
function placeFood() {
    let validSpot = false;
    while (!validSpot) {
        food.x = Math.floor(Math.random() * cols);
        food.y = Math.floor(Math.random() * rows);

        // Check if food is on snake
        let onSnake = snake.some(part => part.x === food.x && part.y === food.y);
        if (!onSnake) {
            validSpot = true;
        }
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').innerText = score;
}

// Start the timer
function startTimer() {
    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(() => {
        seconds++;
        let mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        let secs = (seconds % 60).toString().padStart(2, '0');
        document.getElementById('time').innerText = `${mins}-${secs}`;
    }, 1000);
}

// Stop the timer
function stopTimer() {
    clearInterval(timerInterval);
}

// Start the game
function startGame() {
    if (isPlaying) return;

    isPlaying = true;
    score = 0;
    seconds = 0;
    direction = "up";

    // Reset snake position
    snake.length = 0;
    snake.push({ x: 5, y: 5 }, { x: 5, y: 6 }, { x: 5, y: 7 });

    // Clear old food
    document.querySelectorAll('.food').forEach(el => el.classList.remove('food'));

    // Place new food
    placeFood();

    // Update UI
    updateScore();

    // Hide modal
    document.querySelector('.modal').style.display = 'none';
    document.querySelector('.start-game').style.display = 'none';
    document.querySelector('.restart-game').style.display = 'none';

    // Start game loop and timer
    gameInterval = setInterval(gameLoop, 200);
    startTimer();
}

// Game over
function endGame() {
    isPlaying = false;
    clearInterval(gameInterval);
    stopTimer();

    // Update high score if needed
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        document.getElementById('high-score').innerText = highScore;
    }

    // Show game over modal
    document.querySelector('.modal').style.display = 'flex';
    document.querySelector('.start-game').style.display = 'none';
    document.querySelector('.restart-game').style.display = 'block';

    // Allow restart
    addEventListener('keydown', startGame, { once: true });
}

// Main game loop - runs every 200ms
function gameLoop() {
    // Clear old snake
    snake.forEach(part => {
        if (blocks[`${part.y}-${part.x}`]) {
            blocks[`${part.y}-${part.x}`].classList.remove("fill");
        }
    });

    // Draw food
    if (blocks[`${food.y}-${food.x}`]) {
        blocks[`${food.y}-${food.x}`].classList.add("food");
    }

    // Calculate new head position
    let newHead = { ...snake[0] };

    if (direction === "left") newHead.x -= 1;
    if (direction === "right") newHead.x += 1;
    if (direction === "up") newHead.y -= 1;
    if (direction === "down") newHead.y += 1;

    // Check if hit wall
    if (newHead.x < 0 || newHead.x >= cols || newHead.y < 0 || newHead.y >= rows) {
        endGame();
        return;
    }

    // Check if hit itself
    if (snake.some(part => part.x === newHead.x && part.y === newHead.y)) {
        endGame();
        return;
    }

    // Check if ate food
    if (newHead.x === food.x && newHead.y === food.y) {
        // Remove old food
        blocks[`${food.y}-${food.x}`].classList.remove("food");

        // Increase score
        score += 10;
        updateScore();

        // Place new food
        placeFood();

        // Grow snake (add new head, don't remove tail)
        snake.unshift(newHead);
    } else {
        // Move snake (add new head, remove tail)
        snake.unshift(newHead);
        snake.pop();
    }

    // Draw snake
    drawSnake();
}

// Listen for arrow keys to change direction
addEventListener("keydown", e => {
    if (e.key === "ArrowLeft" && direction !== "right") direction = "left";
    if (e.key === "ArrowRight" && direction !== "left") direction = "right";
    if (e.key === "ArrowUp" && direction !== "down") direction = "up";
    if (e.key === "ArrowDown" && direction !== "up") direction = "down";
});

// Listen for any key to start game
addEventListener('keydown', startGame, { once: true });
