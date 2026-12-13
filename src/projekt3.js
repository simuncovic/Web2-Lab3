var c = document.getElementById("myCanvas");
var ctx = c.getContext("2d");
var gameStarted = false;
const BRICK_ROWS = 5, BRICK_COLS = 10;                  // broj redova i stupaca cigli
const BRICK_PADDING_X = 30, BRICK_PADDING_Y = 15;       // dimenzije cigle, razmaci medu ciglama i od rubova ekrana
const BRICK_SIDE_OFFSET = 45, BRICK_WIDTH = 84;
const BRICK_HEIGHT = 25, BRICK_TOP_OFFSET = 75;       
const PALICA_HEIGHT = 25, PALICA_WIDTH = 125;           // dimenzije palice
const PALICA_OFFSET_BOTTOM = 30, PALICA_SPEED = 9;
const PALICA_X_POS = (c.width - PALICA_WIDTH) / 2;      // pozicija palice na x-osi
const PALICA_Y_POS = c.height - PALICA_OFFSET_BOTTOM - PALICA_HEIGHT;       // pozicija palice na y-osi
const BALL_RADIUS = 10, BALL_XSPEED = 5;                // dimenzije i brzina loptice po x i y osima
const BALL_YSPEED = 5;          
var bricks, prviUdarCigla;      // cigle
var palicax;                    // x koordinata palice
var ballx, bally, dx, dy;       // loptica
var score;                      // varijabla za score
var bestScore = Number(localStorage.getItem("breakoutBestScore")) || 0;         // ako bestScore nije jos definiran postavi na 0
var gameOver;                                                   // zastavica za kraj igre
var leftPressed = false, rightPressed = false;                  // zastavice kojima pratimo jesu li strelice pritisnute


const BRICK_COLORS = [
    "rgb(153, 51, 0)",    // 1. red: smedja
    "rgb(255, 0, 0)",     // 2. crvena
    "rgb(255, 153, 204)", // 3. ruzicasta
    "rgb(0, 255, 0)",     // 4. zelena
    "rgb(255, 255, 153)"  // 5. zuta
];

// crtamo pocetni zaslon prema uputama vjezbe
function drawStartScreen() {
    ctx.fillStyle='white';
    ctx.font='bold 36px Helvetica';
    ctx.textAlign='center';
    ctx.textBaseline = "middle"
    ctx.fillText(
        'BREAKOUT', c.width / 2, c.height / 2);

    ctx.fillStyle='white';
    ctx.font='italic bold 18px Helvetica';
    ctx.textAlign='center';
    ctx.textBaseline = "middle"
    ctx.fillText(
        'Press SPACE to begin', c.width / 2, c.height / 2 + 37);
}

drawStartScreen();

// funkcija za pokretanje igre, crta cigle, palicu
function startGame() {
    // postavljamo zastavice na pocetku igre
    gameStarted = true;
    gameOver = false;
    leftPressed = false;
    rightPressed = false;
    score = 0;

    // redom crtamo sve elemente - score, cigle, palicu, lopticu
    drawScore();

    bricks = initBricks();
    prviUdarCigla = false
    drawBricks(bricks);

    palicax = PALICA_X_POS;
    drawPalicu();

    ballx = palicax + PALICA_WIDTH / 2;
    bally = PALICA_Y_POS - BALL_RADIUS;
    dx = Math.random() < 0.5 ? BALL_XSPEED : -BALL_XSPEED;          // nasumican smjer za pocetno kretanje loptice
    dy = -BALL_YSPEED;
    drawBall();

    animationLoop();
}

// funkcija za crtanje score i best score - polozaji prema slici u uputama vjezbe
function drawScore() {
    ctx.fillStyle='white';
    ctx.font='18px Helvetica';
    ctx.textAlign='left';
    ctx.textBaseline = "top"
    ctx.fillText(
        `Score: ${score}`, 20, 20);     

    ctx.fillStyle='white';
    ctx.font='18px Helvetica';
    ctx.textAlign='right';
    ctx.textBaseline = "top"
    ctx.fillText(
        `Best score: ${bestScore}`, c.width - 100, 20);
}

// funkcija za punjenje polja bricks ciglama
function initBricks() {
    var polje = [];
    for (let i = 0; i < BRICK_ROWS; i++) {
        for (let j = 0; j < BRICK_COLS; j++) {
            x = BRICK_SIDE_OFFSET + j * (BRICK_WIDTH + BRICK_PADDING_X);
            y = BRICK_TOP_OFFSET + i * (BRICK_HEIGHT + BRICK_PADDING_Y);
            polje.push({ x: x, y: y, row: i, col: j, broken: false });
        }
    }
    return polje;
}

function drawBricks(bricks) {
    for (const brick of bricks) {
        if (!brick.broken) {
            // 3D efekt: gornji/lijevi svijetli rub i donji/desni tamni rub
            ctx.fillStyle = BRICK_COLORS[brick.row];
            ctx.fillRect(brick.x, brick.y, BRICK_WIDTH, BRICK_HEIGHT);

            ctx.lineWidth = 2;
            ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
            ctx.beginPath();
            ctx.moveTo(brick.x, brick.y + BRICK_HEIGHT);
            ctx.lineTo(brick.x, brick.y);
            ctx.lineTo(brick.x + BRICK_WIDTH, brick.y);
            ctx.stroke();

            ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
            ctx.beginPath();
            ctx.moveTo(brick.x + BRICK_WIDTH, brick.y);
            ctx.lineTo(brick.x + BRICK_WIDTH, brick.y + BRICK_HEIGHT);
            ctx.lineTo(brick.x, brick.y + BRICK_HEIGHT);
            ctx.stroke();
        }
    }
}

// crtanje palice sa 3D efektom
function drawPalicu() {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 4;

    ctx.fillStyle = "white";
    ctx.fillRect(palicax, PALICA_Y_POS, PALICA_WIDTH, PALICA_HEIGHT);

    // gornji svijetli rub za efekt dubine
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillRect(palicax, PALICA_Y_POS, PALICA_WIDTH, 3);
    ctx.restore();
}

// crtanje loptice
function drawBall() {
    const size = BALL_RADIUS * 2;
    const left = ballx - BALL_RADIUS;
    const top = bally - BALL_RADIUS;

    const grad = ctx.createLinearGradient(left, top, left + size, top + size);
    grad.addColorStop(0, "rgb(245, 245, 245)");
    grad.addColorStop(0.5, "rgb(205, 205, 205)");
    grad.addColorStop(1, "rgb(163, 163, 163)");

    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(left, top, size, size);

    // svijetli rub (gore/lijevo) i tamni rub (dolje/desno) za 3D dojam
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.moveTo(left, top + size);
    ctx.lineTo(left, top);
    ctx.lineTo(left + size, top);
    ctx.stroke();

    ctx.strokeStyle = "rgba(0, 0, 0, 0.65)";
    ctx.beginPath();
    ctx.moveTo(left + size, top);
    ctx.lineTo(left + size, top + size);
    ctx.lineTo(left, top + size);
    ctx.stroke();
    ctx.restore();
}

// funkcija za crtanje upute za ponovno pokretanje na kraju igre
function drawRestartPrompt() {
    ctx.fillStyle = "white";
    ctx.font = "bold 18px Helvetica";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Press SPACE to restart", c.width / 2, c.height / 2 + 42);
}

// prvi event listener za tipke, ako je pritisnut space igra zapocinje
// isto tako na kraju igre ceka space za ponovno pokretanje
document.addEventListener("keydown", function (event) {
    if (!gameStarted && event.code === "Space") {
        gameStarted = true;
        event.preventDefault();
        ctx.clearRect(0, 0, c.width, c.height);
        startGame();
    } else if (gameOver && (event.code === "Space")) {
        event.preventDefault();
        ctx.clearRect(0, 0, c.width, c.height);
        startGame();
    }
});

// reakcija na pritisak tipke
document.addEventListener("keydown", function (event) {
    if (event.code === "ArrowLeft") {
        leftPressed = true;
        event.preventDefault();
    } else if (event.code === "ArrowRight") {
        rightPressed = true;
        event.preventDefault();
    }
});

// reakcija na otpustanje tipke
document.addEventListener("keyup", function (event) {
    if (event.code === "ArrowLeft") {
        leftPressed = false;
    } else if (event.code === "ArrowRight") {
        rightPressed = false;
    }
});

// animacijska petlja
function animationLoop() {
    if (leftPressed) {
        palicax -= PALICA_SPEED;            // pomicanje palice u lijevo
        if (palicax < 0)
            palicax = 0;
    }
    else if (rightPressed) {
        palicax += PALICA_SPEED;            // pomicanje palice u desno
        if (palicax > c.width - PALICA_WIDTH)
            palicax = c.width - PALICA_WIDTH;
    }
    ballx += dx;
    bally += dy;

    // odbijanje o rubove i palicu, promjena smjera
    if (ballx - BALL_RADIUS < 0 || ballx + BALL_RADIUS > c.width)
        dx = -dx;
    if (bally - BALL_RADIUS < 0)
        dy = -dy;
    if (bally + BALL_RADIUS > PALICA_Y_POS && ballx + BALL_RADIUS >= palicax && ballx - BALL_RADIUS <= palicax + PALICA_WIDTH && dy > 0) { // sudar s palicom
        let udarnaTocka = (ballx - (palicax + PALICA_WIDTH / 2)) / (PALICA_WIDTH / 2);
        udarnaTocka = Math.max(-1, Math.min(1, udarnaTocka));

        const trenutnaBrzina = Math.hypot(dx, dy);
        // maksimalni vodoravni kut da loptica ne leti previse vodoravno
        const maxVx = trenutnaBrzina * 0.85;
        dx = udarnaTocka * maxVx;

        const preostaloY = Math.max(2, Math.sqrt(Math.max(0, trenutnaBrzina * trenutnaBrzina - dx * dx)));
        dy = -preostaloY;
        bally = PALICA_Y_POS - BALL_RADIUS;
    }
    if (bally - BALL_RADIUS > c.height) { // ako ode ispod palice gotova igra
        gameOver = true;
        ctx.clearRect(0, 0, c.width, c.height);
        drawBricks(bricks);
        drawPalicu();
        drawBall();
        drawScore();

        ctx.fillStyle = "yellow";
        ctx.font = "bold 40px Helvetica";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("GAME OVER", c.width / 2, c.height / 2);
        drawRestartPrompt();
        return;
    }

    // for petlja za prolazak kroz sudare s ciglama
    for (const brick of bricks) {
        if (!brick.broken) {
            if (ballx + BALL_RADIUS >= brick.x && ballx - BALL_RADIUS <= brick.x + BRICK_WIDTH && 
                bally + BALL_RADIUS >= brick.y && bally - BALL_RADIUS <= brick.y + BRICK_HEIGHT) {
                if (!prviUdarCigla) prviUdarCigla = true;
                brick.broken = true;
                score++;

                // ak je ovo novi bestScore azuriraj ga u localStorageu
                if (score > bestScore) {
                    bestScore = score;
                    localStorage.setItem("breakoutBestScore", bestScore);
                }

                // uvjet za pobjedu (pogodene sve cigle)
                if (score >= BRICK_ROWS * BRICK_COLS) {
                    gameOver = true;
                    ctx.clearRect(0, 0, c.width, c.height);
                    drawBricks(bricks);
                    drawPalicu();
                    drawBall();
                    drawScore();

                    ctx.fillStyle = "green";
                    ctx.font = "bold 40px Helvetica";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText("YOU WON!!! WELL DONE! :D", c.width / 2, c.height / 2);            // tekst za pobjedu
                    drawRestartPrompt();
                    return;
                }

                const udarLijeviRub = Math.abs(ballx - brick.x) <= BALL_RADIUS;
                const udarDesniRub = Math.abs(ballx - (brick.x + BRICK_WIDTH)) <= BALL_RADIUS;
                if (udarLijeviRub || udarDesniRub) {
                     // udar u rub cigle - promjena brzine
                    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {             // ogranicenje brzine loptice
                        dx *= 1.1;
                        dy *= 1.1;
                    }
                }
                dy = -dy;
                break;
            }
        }
    }

    ctx.clearRect(0, 0, c.width, c.height);
    drawBricks(bricks);
    drawPalicu();
    drawBall();
    drawScore();
    requestAnimationFrame(animationLoop);
}
