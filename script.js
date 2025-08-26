const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Ukuran canvas akan disesuaikan dengan ukuran layar
let screenWidth = window.innerWidth;
let screenHeight = window.innerHeight;

canvas.width = screenWidth;
canvas.height = screenHeight;

// Muat semua aset gambar
const birdImg = new Image();
birdImg.src = 'assets/bird.jpg';

const bgImg = new Image();
bgImg.src = 'assets/background.png';

const pipeImg = new Image();
pipeImg.src = 'assets/pipe.png';

const groundImg = new Image();
groundImg.src = 'assets/ground.png';

// Muat suara
const jumpSound = new Audio('assets/flap.mp3');

// Pengaturan Game
let birdX = screenWidth / 4;
let birdY = screenHeight / 2;
let birdWidth = 50; // Sesuaikan ukuran burung jika perlu
let birdHeight = 50;
let velocity = 0;
const gravity = 0.3;
const jumpStrength = -6;
let score = 0;
let gameOver = false;
const groundHeight = 100; // Sesuaikan tinggi tanah

// Pengaturan Pipa
let pipes = [];
const pipeWidth = 80;
const pipeGap = 150; // Jarak antara pipa atas dan bawah (disesuaikan)
let pipeX = screenWidth;
const pipeSpeed = 3;

// Fungsi untuk menggambar
function draw() {
    // Latar belakang
    ctx.drawImage(bgImg, 0, 0, screenWidth, screenHeight - groundHeight);
    
    // Pipa
    for (let i = 0; i < pipes.length; i++) {
        let p = pipes [i];
        let topPipeHeight = p.topHeight;
        let bottomPipeY = topPipeHeight + pipeGap;

        // Pipa atas
        ctx.drawImage(pipeImg, p.x, 0, pipeWidth, topPipeHeight);

        // Pipa bawah
        ctx.drawImage(pipeImg, p.x, bottomPipeY, pipeWidth, screenHeight - bottomPipeY - groundHeight);
    }

    // Tanah
    ctx.drawImage(groundImg, 0, screenHeight - groundHeight, screenWidth, groundHeight);

    // Burung
    ctx.drawImage(birdImg, birdX, birdY, birdWidth, birdHeight);

    // Skor
    ctx.fillStyle = "white";
    ctx.font = "45px 'Press Start 2P', sans-serif"; // Pastikan font ini tersedia atau ganti
    ctx.fillText(score, screenWidth / 2, 50);

    // Tampilan Game Over
    if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(0, 0, screenWidth, screenHeight);
        ctx.fillStyle = "white";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", screenWidth / 2, screenHeight / 2 - 50);
        ctx.font = "20px 'Press Start 2P', sans-serif";
        ctx.fillText("Klik atau Ketuk untuk Mulai Lagi", screenWidth / 2, screenHeight / 2);
    }
}

// Fungsi utama game loop
function update() {
    if (gameOver) {
        return;
    }

    // Gravitasi Burung
    velocity += gravity;
    birdY += velocity;

    // Gerakkan Pipa
    for (let i = 0; i < pipes.length; i++) {
        pipes [i].x -= pipeSpeed;

        let topPipeHeight = pipes [i].topHeight;
        let bottomPipeY = topPipeHeight + pipeGap;

        // Deteksi tabrakan dengan pipa atas
        if (
            birdX < pipes [i].x + pipeWidth &&
            birdX + birdWidth > pipes [i].x &&
            birdY < topPipeHeight
        ) {
            endGame();
        }

        // Deteksi tabrakan dengan pipa bawah
        if (
            birdX < pipes [i].x + pipeWidth &&
            birdX + birdWidth > pipes [i].x &&
            birdY + birdHeight > bottomPipeY
        ) {
            endGame();
        }

        // Tambah skor jika melewati pipa
        if (pipes [i].x + pipeWidth < birdX && !pipes [i].passed) {
            score++;
            pipes [i].passed = true;
        }

        // Hapus pipa yang sudah lewat
        if (pipes [i].x + pipeWidth < 0) {
            pipes.shift();
        }
    }

    // Deteksi tabrakan dengan tanah atau langit
    if (birdY + birdHeight > screenHeight - groundHeight || birdY < 0) {
        endGame();
    }

    // Buat pipa baru
    if (pipeX <= screenWidth - 300) { // Jarak antar pipa
        const topPipeHeight = Math.floor(Math.random() * (screenHeight / 2)) + 50; // Tinggi pipa atas acak
        pipes.push({
            x: screenWidth,
            topHeight: topPipeHeight,
            passed: false
        });
        pipeX = screenWidth;
    } else {
        pipeX -= pipeSpeed;
    }

    draw();
    requestAnimationFrame(update);
}

function endGame() {
    gameOver = true;
    velocity = 0; // Hentikan burung jatuh setelah game over
}

function resetGame() {
    birdY = screenHeight / 2;
    velocity = 0;
    pipes = [];
    score = 0;
    gameOver = false;
    pipeX = screenWidth;
    update();
}

// Kontrol
function birdJump() {
    if (!gameOver) {
        velocity = jumpStrength;
        jumpSound.currentTime = 0; // Reset suara agar bisa diputar berulang kali dengan cepat
        jumpSound.play();
    } else {
        resetGame();
    }
}

// Event listener untuk melompat
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        birdJump();
    }
});
window.addEventListener('click', birdJump);
window.addEventListener('touchstart', birdJump);

// Menyesuaikan ukuran canvas saat layar diubah
window.addEventListener('resize', () => {
    screenWidth = window.innerWidth;
    screenHeight = window.innerHeight;
    canvas.width = screenWidth;
    canvas.height = screenHeight;
    resetGame();
});

// Tunggu semua gambar dimuat sebelum memulai game
let assetsLoaded = 0;
const totalAssets = 4;
function onAssetLoad() {
    assetsLoaded++;
    if (assetsLoaded === totalAssets) {
        update(); // Mulai game loop
    }
}

birdImg.onload = onAssetLoad;
bgImg.onload = onAssetLoad;
pipeImg.onload = onAssetLoad;
groundImg.onload = onAssetLoad;