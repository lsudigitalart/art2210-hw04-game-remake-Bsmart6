let player;
let obstacles = [];
let balls = [];
let score = 0;
let gameState = "welcome"; // "welcome", "playing", "gameover"
let gravity = 0.6;
let jumpForce = -12;
let groundY;
let obstacleSpeed = 6;

function setup() {
  createCanvas(600, 400);
  groundY = height - 40;
  resetGame();
}

function draw() {
  background(30);

  if (gameState === "welcome") {
    showWelcomeScreen();
  } else if (gameState === "playing") {
    runGame();
  } else if (gameState === "gameover") {
    showGameOverScreen();
  }
}

function showWelcomeScreen() {
  fill(255);
  textAlign(CENTER, CENTER);
  textSize(32);
  text("Welcome to Bump It Up!", width / 2, height / 3);
  textSize(18);
  text("Rules:\nCollect balls to grow & gain more hits.\nAvoid squares!\nThe longer you survive, the harder it gets.",
       width / 2, height / 2);
  textSize(20);
  text("Press SPACE to Start", width / 2, height * 0.75);
}

function showGameOverScreen() {
  fill(255, 80, 80);
  textAlign(CENTER, CENTER);
  textSize(36);
  text("Game Over!", width / 2, height / 3);
  textSize(20);
  fill(255);
  text("Your Score: " + score, width / 2, height / 2);
  text("Press SPACE to Replay", width / 2, height * 0.65);
}

function runGame() {
  // Draw ground
  fill(200);
  rect(0, groundY, width, height - groundY);

  // Player
  player.update();
  player.show();

  // Obstacles
  if (frameCount % 90 === 0) { // every ~1.5 sec
    let doubleObstacle = random(1) < 0.1; // 10% chance for double
    let w = random(20, 100); // variable width
    obstacles.push(new Obstacle(width, groundY - w, w, w));

    if (doubleObstacle) {
      obstacles.push(new Obstacle(width + 60, groundY - w, w, w));
    }
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    obstacles[i].update();
    obstacles[i].show();

    // Collision
    if (player.hits(obstacles[i])) {
      player.size -= 10; // shrink
      obstacles.splice(i, 1);
      if (player.size < 20) {
        gameState = "gameover";
      }
      continue;
    }

    if (obstacles[i].offscreen()) {
      obstacles.splice(i, 1);
    }
  }

  // Balls
  if (frameCount % 180 === 0) { // every ~3 sec
    balls.push(new Ball(width, groundY - 150));
  }

  for (let i = balls.length - 1; i >= 0; i--) {
    balls[i].update();
    balls[i].show();

    if (player.collects(balls[i])) {
      player.size += 10; // grow
      balls.splice(i, 1);
    } else if (balls[i].offscreen()) {
      balls.splice(i, 1);
    }
  }

  // Score & difficulty
  score++;
  if (score % 300 === 0) { // every ~5 seconds
    obstacleSpeed += 1; // get faster
  }

  fill(255);
  textSize(20);
  text("Score: " + score, 70, 30);
}

function keyPressed() {
  if (key === " " || key === "Spacebar") {
    if (gameState === "welcome") {
      gameState = "playing";
      resetGame();
    } else if (gameState === "gameover") {
      gameState = "playing";
      resetGame();
    } else if (gameState === "playing") {
      player.jump();
    }
  }
}

function resetGame() {
  player = new Player();
  obstacles = [];
  balls = [];
  score = 0;
  obstacleSpeed = 6;
}

// ---- Player Class ----
class Player {
  constructor() {
    this.x = 80;
    this.y = groundY;
    this.vy = 0;
    this.size = 30; // grows/shrinks
  }

  jump() {
    if (this.y >= groundY - this.size / 2) {
      this.vy = jumpForce;
    }
  }

  update() {
    this.y += this.vy;
    this.vy += gravity;

    if (this.y > groundY - this.size / 2) {
      this.y = groundY - this.size / 2;
      this.vy = 0;
    }
  }

  show() {
    fill(80, 200, 255);
    ellipse(this.x, this.y, this.size);
  }

  hits(obstacle) {
    return collideRectCircle(obstacle.x, obstacle.y, obstacle.w, obstacle.h,
                             this.x, this.y, this.size);
  }

  collects(ball) {
    let d = dist(this.x, this.y, ball.x, ball.y);
    return d < (this.size / 2 + ball.r);
  }
}

// ---- Obstacle Class ----
class Obstacle {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
  }

  update() {
    this.x -= obstacleSpeed;
  }

  show() {
    fill(255, 100, 100);
    rect(this.x, this.y, this.w, this.h);
  }

  offscreen() {
    return this.x + this.w < 0;
  }
}

// ---- Ball Class ----
class Ball {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.r = 10;
  }

  update() {
    this.x -= obstacleSpeed;
  }

  show() {
    fill(100, 255, 100);
    ellipse(this.x, this.y, this.r * 2);
  }

  offscreen() {
    return this.x + this.r < 0;
  }
}