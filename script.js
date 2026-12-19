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
let gameStarted = false; // Oyunun başlayıp başlamadığını tutar

// OYUNU BAŞLATMA BUTONU KONTROLÜ
startBtn.addEventListener('click', () => {
    startScreen.style.display = 'none'; // Giriş ekranını gizle
    spaceship.style.display = 'block'; // Gemiyi göster
    ui.style.display = 'flex';         // Puan tablosunu göster
    gameStarted = true;                // Oyunu başlat
    startGameLoop();                   // Meteor yağmurunu başlat
});

// GEMİYİ HAREKET ETTİRME
gameField.addEventListener('mousemove', (e) => {
    if (!gameStarted) return;
    spaceshipX = e.clientX;
    spaceship.style.left = (spaceshipX - 30) + 'px';
});

// LAZER ATEŞLEME
gameField.addEventListener('click', () => {
    if (!gameStarted || health <= 0) return;

    const laser = document.createElement('div');
    laser.classList.add('laser');
    laser.style.left = spaceshipX + 'px';
    laser.style.bottom = '70px';
    gameField.appendChild(laser);

    let laserPos = 70;
    let laserInterval = setInterval(() => {
        laserPos += 10;
        laser.style.bottom = laserPos + 'px';

        if (laserPos > window.innerHeight) {
            clearInterval(laserInterval);
            laser.remove();
        }
    }, 10);
});

// METEOR YAĞMURU FONKSİYONU
function startGameLoop() {
    setInterval(() => {
        if (health <= 0) return;

        const meteor = document.createElement('div');
        meteor.classList.add('meteor');
        meteor.innerText = '☄️';
        meteor.style.left = Math.random() * (window.innerWidth - 40) + 'px';
        meteor.style.top = '0px';
        gameField.appendChild(meteor);

        let meteorPos = 0;
        let meteorInterval = setInterval(() => {
            meteorPos += 4;
            meteor.style.top = meteorPos + 'px';

            const lasers = document.querySelectorAll('.laser');
            lasers.forEach(laser => {
                if (isColliding(laser, meteor)) {
                    score += 10;
                    scoreDisplay.innerText = "Puan durumu: " + score;
                    clearInterval(meteorInterval);
                    meteor.remove();
                    laser.remove();
                }
            });

            if (isColliding(spaceship, meteor)) {
                health -= 1;
                healthDisplay.innerText = "Can sayısı: " + health;
                clearInterval(meteorInterval);
                meteor.remove();

                if (health <= 0) {
                    alert("Oops yandın...OYUN BİTTİ ! Skorun: " + score);
                    window.location.reload();
                }
            }

            if (meteorPos > window.innerHeight) {
                clearInterval(meteorInterval);
                meteor.remove();
            }
        }, 20);
    }, 1000);
}

function isColliding(a, b) {
    let aRect = a.getBoundingClientRect();
    let bRect = b.getBoundingClientRect();
    return !(
        ((aRect.top + aRect.height) < (bRect.top)) ||
        (aRect.top > (bRect.top + bRect.height)) ||
        ((aRect.left + aRect.width) < bRect.left) ||
        (aRect.left > (bRect.left + bRect.width))
    );
}