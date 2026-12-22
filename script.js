const spaceship = document.getElementById('spaceship');
const gameField = document.getElementById('game-field');
const scoreDisplay = document.getElementById('score');
const healthDisplay = document.getElementById('health');
const startScreen = document.getElementById('start-screen');
const startBtn = document.getElementById('start-btn');
const ui = document.getElementById('ui');

let score = 0;
let health = 3;
let spaceshipX = window.innerWidth / 2;
let gameStarted = false;
let isGameOver = false;
let spawnInterval = null;
let activeMeteors = [];
let activeLasers = [];

// Yalnızca JS ile güzel mavi / açık mavi / lacivert uzay teması
function applyOceanSpaceTheme() {
    const existingBg = document.getElementById('js-space-bg');
    if (existingBg) existingBg.remove();

    const bg = document.createElement('div');
    bg.id = 'js-space-bg';
    bg.style.cssText = [
        'position: fixed',
        'inset: 0',
        'z-index: 0',
        'pointer-events: none',
        'background: linear-gradient(180deg, #030b1c 0%, #09214d 45%, #124b82 78%, #38bdf8 100%)'
    ].join(';');

    const nebula = document.createElement('div');
    nebula.style.cssText = [
        'position: absolute',
        'inset: 0',
        'background: radial-gradient(circle at 25% 22%, rgba(125, 211, 252, 0.28), transparent 42%),' +
        'radial-gradient(circle at 78% 35%, rgba(59, 130, 246, 0.26), transparent 48%),' +
        'radial-gradient(circle at 50% 88%, rgba(186, 230, 253, 0.22), transparent 45%)'
    ].join(';');
    bg.appendChild(nebula);

    for (let i = 0; i < 55; i++) {
        const star = document.createElement('div');
        const size = (i % 3) + 1.5;
        star.style.cssText = [
            'position: absolute',
            `width: ${size}px`,
            `height: ${size}px`,
            'border-radius: 50%',
            `left: ${Math.random() * 100}%`,
            `top: ${Math.random() * 100}%`,
            `background: ${i % 3 === 0 ? '#ffffff' : '#bae6fd'}`,
            `opacity: ${(0.3 + Math.random() * 0.65).toFixed(2)}`
        ].join(';');
        bg.appendChild(star);
    }

    document.body.prepend(bg);
    gameField.style.position = 'relative';
    gameField.style.background = 'transparent';
    gameField.style.zIndex = '1';
}

applyOceanSpaceTheme();

// BAŞLAT BUTONU
startBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    spaceship.style.display = 'block';
    spaceship.style.zIndex = '3';
    ui.style.display = 'flex';
    ui.style.zIndex = '4';

    score = 0;
    health = 3;
    gameStarted = true;
    isGameOver = false;

    updateHUD();
    clearEntities();
    startMeteorSpawner();
    requestAnimationFrame(gameLoop);
});

function updateHUD() {
    scoreDisplay.innerText = 'Puan durumu: ' + score;
    healthDisplay.innerText = 'Can sayısı: ' + Math.max(0, health);
}

function clearEntities() {
    activeMeteors.forEach(m => m.el.remove());
    activeLasers.forEach(l => l.el.remove());
    activeMeteors = [];
    activeLasers = [];
}

// GEMİYİ MOUSE İLE HAREKET ETTİR
gameField.addEventListener('mousemove', (e) => {
    if (!gameStarted || isGameOver) return;
    const rect = gameField.getBoundingClientRect();
    const x = e.clientX - rect.left;
    spaceshipX = Math.max(30, Math.min(rect.width - 30, x));
    spaceship.style.left = (spaceshipX - 30) + 'px';
});

// TEK TEK LAZER ATEŞLEME (boşa atınca can gitmez)
gameField.addEventListener('click', () => {
    if (!gameStarted || isGameOver) return;

    const el = document.createElement('div');
    el.classList.add('laser');
    el.style.left = spaceshipX + 'px';
    el.style.bottom = '70px';
    el.style.zIndex = '2';
    gameField.appendChild(el);

    activeLasers.push({
        el,
        bottom: 70,
        active: true
    });
});

// METEOR ÜRETİMİ (bir tık daha hızlı, yine rahat tempo)
function startMeteorSpawner() {
    clearInterval(spawnInterval);

    function spawnSingleMeteor() {
        if (!gameStarted || isGameOver) return;

        const fieldWidth = gameField.clientWidth || window.innerWidth;
        const el = document.createElement('div');
        el.classList.add('meteor');
        el.innerText = '☄️';
        el.style.left = Math.random() * Math.max(0, fieldWidth - 50) + 'px';
        el.style.top = '0px';
        el.style.zIndex = '2';
        gameField.appendChild(el);

        activeMeteors.push({
            el,
            top: 0,
            speed: 1.45 + Math.random() * 0.45, // Öncekine göre bir tık daha hızlı
            active: true
        });
    }

    spawnInterval = setInterval(() => {
        if (!gameStarted || isGameOver) return;

        // %65 ihtimalle 1 meteor, %35 ihtimalle 2 meteor
        const burstCount = Math.random() < 0.65 ? 1 : 2;
        for (let i = 0; i < burstCount; i++) {
            setTimeout(() => {
                spawnSingleMeteor();
            }, i * 520);
        }
    }, 1850);
}

function loseHealth(message) {
    if (isGameOver) return;
    health -= 1;
    updateHUD();

    // Kısa açık mavi hasar efekti
    gameField.style.boxShadow = 'inset 0 0 70px rgba(125, 211, 252, 0.55)';
    setTimeout(() => {
        gameField.style.boxShadow = 'none';
    }, 180);

    if (health <= 0) {
        isGameOver = true;
        gameStarted = false;
        clearInterval(spawnInterval);
        setTimeout(() => {
            alert(`${message} OYUN BİTTİ! Skorun: ${score}`);
            window.location.reload();
        }, 50);
    }
}

// ANA DÖNGÜ
function gameLoop() {
    if (!gameStarted || isGameOver) return;

    const fieldHeight = gameField.clientHeight || window.innerHeight;

    // Lazerleri ilerlet
    for (const laser of activeLasers) {
        if (!laser.active) continue;
        laser.bottom += 10;
        laser.el.style.bottom = laser.bottom + 'px';

        if (laser.bottom > fieldHeight + 30) {
            laser.active = false;
            laser.el.remove();
        }
    }

    // Meteorları ilerlet ve çarpışma/kaçma kontrolü yap
    for (const meteor of activeMeteors) {
        if (!meteor.active) continue;

        meteor.top += meteor.speed;
        meteor.el.style.top = meteor.top + 'px';

        // 1) Lazer ile vuruldu mu?
        for (const laser of activeLasers) {
            if (!laser.active) continue;
            if (isColliding(laser.el, meteor.el)) {
                laser.active = false;
                meteor.active = false;
                laser.el.remove();
                meteor.el.remove();
                score += 10;
                updateHUD();
                break;
            }
        }
        if (!meteor.active) continue;

        // 2) Geminin / mouse'un üzerine çarptı mı?
        if (isColliding(spaceship, meteor.el)) {
            meteor.active = false;
            meteor.el.remove();
            loseHealth('Meteor gemiye çarptı!');
            if (isGameOver) return;
            continue;
        }

        // 3) Aşağı kaçtı mı?
        if (meteor.top >= fieldHeight - 35) {
            meteor.active = false;
            meteor.el.remove();
            loseHealth('Bir meteor aşağı kaçtı!');
            if (isGameOver) return;
        }
    }

    activeLasers = activeLasers.filter(l => l.active);
    activeMeteors = activeMeteors.filter(m => m.active);

    requestAnimationFrame(gameLoop);
}

function isColliding(a, b) {
    const aRect = a.getBoundingClientRect();
    const bRect = b.getBoundingClientRect();
    return !(
        aRect.right < bRect.left ||
        aRect.left > bRect.right ||
        aRect.bottom < bRect.top ||
        aRect.top > bRect.bottom
    );
}
