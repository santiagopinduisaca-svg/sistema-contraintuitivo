let player, obstacle, fakeButton, realButton;
let gameWon = false;

// SONIDO
let osc;

// CÁMARA
let video;
let prevFrame;
let calmLevel = 100; // mientras más alto, más quieto estás

function setup() {
  createCanvas(windowWidth, windowHeight);

  // JUGADOR
  player = createSprite(width / 2, height / 2, 40, 40);
  player.shapeColor = color(0, 200, 255);
  player.velocity.x = random(-2, 2);
  player.velocity.y = random(-2, 2);

  // OBSTÁCULO
  obstacle = createSprite(width / 2, height / 4, 80, 80);
  obstacle.shapeColor = color(255, 0, 0);

  // BOTONES
  fakeButton = createSprite(width / 4, height - 100, 60, 60);
  fakeButton.shapeColor = color(255, 255, 0);

  realButton = createSprite(width - 80, 80, 30, 30);
  realButton.shapeColor = color(0, 255, 0);

  // SONIDO
  osc = new p5.Oscillator("triangle");
  osc.start();
  osc.amp(0);

  // CÁMARA
  video = createCapture(VIDEO);
  video.size(160, 120);
  video.hide();
  prevFrame = createImage(160, 120);
}

function draw() {
  background(0);

  if (!gameWon) {
    medirCalma();

    // REBOTE EN BORDES
    if (player.position.x < 20 || player.position.x > width - 20) {
      player.velocity.x *= -1;
    }
    if (player.position.y < 20 || player.position.y > height - 20) {
      player.velocity.y *= -1;
    }

    // COLISIÓN
    if (player.overlap(obstacle)) {
      player.velocity.x = random(-4, 4);
      player.velocity.y = random(-4, 4);
      sonidoMolesto();
    }

    // GANAR
    if (player.overlap(realButton)) {
      gameWon = true;
      osc.amp(0);
    }
  }

  drawSprites();

  // MENSAJE DE CALMA
  fill(255);
  textSize(16);
  textAlign(CENTER);
  text("CALMA: " + calmLevel, width / 2, 30);

  if (gameWon) {
    textSize(40);
    text("GANASTE\nNO TE MOVISTE", width / 2, height / 2);
  }
}

// CLIC
function mousePressed() {
  userStartAudio();

  if (
    mouseX > fakeButton.position.x - fakeButton.width / 2 &&
    mouseX < fakeButton.position.x + fakeButton.width / 2 &&
    mouseY > fakeButton.position.y - fakeButton.height / 2 &&
    mouseY < fakeButton.position.y + fakeButton.height / 2
  ) {
    player.velocity.x = random(-6, 6);
    player.velocity.y = random(-6, 6);
    sonidoMolesto();
  } else {
    obstacle.position.x = random(width);
    obstacle.position.y = random(height);
  }
}

// SONIDO
function sonidoMolesto() {
  osc.freq(random(200, 900));
  osc.amp(0.3, 0.05);
  osc.amp(0, 0.3);
}

// MEDIR CALMA
function medirCalma() {
  video.loadPixels();
  prevFrame.loadPixels();

  let diferencia = 0;

  for (let i = 0; i < video.pixels.length; i += 4) {
    diferencia += abs(video.pixels[i] - prevFrame.pixels[i]);
  }

  // SI TE MUEVES → PIERDES CALMA
  if (diferencia > 30000) {
    calmLevel -= 2;
    player.velocity.x += random(-0.5, 0.5);
    player.velocity.y += random(-0.5, 0.5);
    sonidoMolesto();
  } else {
    calmLevel += 1;
  }

  calmLevel = constrain(calmLevel, 0, 100);

  prevFrame.copy(
    video,
    0, 0, video.width, video.height,
    0, 0, prevFrame.width, prevFrame.height
  );
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
