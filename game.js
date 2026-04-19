const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const gameOverlay = document.getElementById('gameOverlay');
const startOverlay = document.getElementById('startOverlay');

let score = 0;
let timeLeft = 30;
let gameActive = false;
let isDragging = false;
let items = [];

const basket = {
    x: canvas.width / 2 - 50,
    y: canvas.height - 80,
    width: 100,
    height: 80,
    emoji: '🧺'
};

const itemTypes = [
    { emoji: '🍎', type: 'good', points: 5 },   
    { emoji: '🍞', type: 'good', points: 10 },  
    { emoji: '🥛', type: 'good', points: 15 },
    { emoji: '🧀', type: 'good', points: 20 },
    { emoji: '🤢', type: 'bad', points: 0 }     
];

function startGame() {
    startOverlay.classList.add('hidden');
    gameActive = true;
    startTimer();
    draw();
}

// Click and Drag Logic
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Check if clicking on/near the basket
    if (mouseX >= basket.x && mouseX <= basket.x + basket.width) {
        isDragging = true;
    }
});

window.addEventListener('mouseup', () => isDragging = false);

canvas.addEventListener('mousemove', (e) => {
    if (isDragging && gameActive) {
        const rect = canvas.getBoundingClientRect();
        basket.x = (e.clientX - rect.left) - basket.width / 2;

        // Keep inside canvas
        if (basket.x < 0) basket.x = 0;
        if (basket.x > canvas.width - basket.width) basket.x = canvas.width - basket.width;
    }
});

function spawnItem() {
    items.push({
        x: Math.random() * (canvas.width - 40) + 20,
        y: -50,
        ...itemTypes[Math.floor(Math.random() * itemTypes.length)],
        speed: 3 + Math.random() * 4
    });
}

function update() {
    if (!gameActive) return;

    items.forEach((item, index) => {
        item.y += item.speed;

        // Collision logic with the basket emoji area
        if (item.y + 20 > basket.y && item.x > basket.x && item.x < basket.x + basket.width) {
            if (item.type === 'good') {
                score += item.points;
            } else {
                timeLeft = Math.max(0, timeLeft - 5);
            }
            items.splice(index, 1);
            scoreEl.innerText = score;
        }
        if (item.y > canvas.height) items.splice(index, 1);
    });

    if (Math.random() < 0.04) spawnItem();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Basket Emoji
    ctx.textAlign = "left";
    ctx.font = "80px Arial";
    ctx.fillText(basket.emoji, basket.x, basket.y + 60);

    // Draw Items
    ctx.textAlign = "center";
    items.forEach(item => {
        ctx.font = "40px Arial";
        ctx.fillText(item.emoji, item.x, item.y);
    });

    if (gameActive) {
        update();
        requestAnimationFrame(draw);
    }
}

function startTimer() {
    const countdown = setInterval(() => {
        if (timeLeft > 0 && gameActive) {
            timeLeft--;
            timerEl.innerText = timeLeft;
        } else {
            gameActive = false;
            clearInterval(countdown);
            gameOverlay.classList.remove('hidden');
            document.getElementById('finalScoreDisplay').innerText = `Score: ${score}`;
        }
    }, 1000);
}