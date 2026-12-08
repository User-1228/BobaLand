// Theme palette and reusable p5.js UI drawing helpers matching Procreate references

const THEMES_PALETTES = {
  original_pink: {
    bgPink: '#FBC6CC',
    bgLightPink: '#FCD5DA',
    panelFill: '#FDECEF',
    buttonFill: '#FCE6E9',
    buttonHover: '#FFF2F4',
    activeTab: '#FDEFEF',
    sidebarBg: '#FBCBD1',
    topBarBg: '#FDE8EB',
    pillFill: '#F9DFE3',
    borderMauve: '#C998A2',
    borderBrown: '#8C6B6E',
    textMauve: '#B67D8A',
    textBrown: '#734B4F',
    scrollTrack: '#EBC2C7',
    scrollThumb: '#F7A9B3'
  },
  strawberry_cream: {
    bgPink: '#F7A8B5',
    bgLightPink: '#FBBEC8',
    panelFill: '#FFF0F3',
    buttonFill: '#FDE2E7',
    buttonHover: '#FFF7F9',
    activeTab: '#FFF3F5',
    sidebarBg: '#F9B6C1',
    topBarBg: '#FDE4E9',
    pillFill: '#FAD4DC',
    borderMauve: '#C97F8E',
    borderBrown: '#7D4A54',
    textMauve: '#B36676',
    textBrown: '#693741',
    scrollTrack: '#E8B2BC',
    scrollThumb: '#F28E9F'
  },
  matcha_garden: {
    bgPink: '#C6DDB6',
    bgLightPink: '#D7E9CB',
    panelFill: '#EFF7E9',
    buttonFill: '#E5F2DC',
    buttonHover: '#F7FBF4',
    activeTab: '#F2F9ED',
    sidebarBg: '#CFE3C1',
    topBarBg: '#EBF5E4',
    pillFill: '#DCECD1',
    borderMauve: '#8AA87B',
    borderBrown: '#4F6944',
    textMauve: '#6E8F5F',
    textBrown: '#3E5734',
    scrollTrack: '#B8CFA9',
    scrollThumb: '#97BC84'
  },
  lavender_milk: {
    bgPink: '#D6C4EA',
    bgLightPink: '#E2D4F1',
    panelFill: '#F4EEFA',
    buttonFill: '#ECE2F7',
    buttonHover: '#FAF7FD',
    activeTab: '#F6F1FC',
    sidebarBg: '#DDD0EE',
    topBarBg: '#F0E8F8',
    pillFill: '#E4D7F3',
    borderMauve: '#9F88BE',
    borderBrown: '#5B4875',
    textMauve: '#856CA8',
    textBrown: '#493763',
    scrollTrack: '#C8B5DF',
    scrollThumb: '#B098CE'
  },
  honey_peach: {
    bgPink: '#FAD0B6',
    bgLightPink: '#FCE0CE',
    panelFill: '#FFF2EA',
    buttonFill: '#FDE8DA',
    buttonHover: '#FFF9F5',
    activeTab: '#FFF4ED',
    sidebarBg: '#FBD8C2',
    topBarBg: '#FDECE2',
    pillFill: '#FADCCB',
    borderMauve: '#C9967B',
    borderBrown: '#7A513D',
    textMauve: '#B37B60',
    textBrown: '#66402E',
    scrollTrack: '#EBC2AA',
    scrollThumb: '#F2A982'
  },
  christmas: {
    bgPink: '#C95A5A',
    bgLightPink: '#DF8787',
    panelFill: '#FAF2E3',
    buttonFill: '#F4E5CA',
    buttonHover: '#FFFDF7',
    activeTab: '#FCF6EA',
    sidebarBg: '#B54848',
    topBarBg: '#F4E6CE',
    pillFill: '#EAD7B4',
    borderMauve: '#2E5A44',
    borderBrown: '#224534',
    textMauve: '#8E2A2A',
    textBrown: '#224534',
    scrollTrack: '#D6B88C',
    scrollThumb: '#C84B4B'
  }
};

const THEME = {
  ...THEMES_PALETTES.original_pink,
  logoPink: '#FBAAB4',
  logoShadow: '#EC7C8A',
  coinGold: '#FBE067',
  coinStroke: '#E3B93B',
  gemPink: '#ED2553',
  gemDark: '#B9143A'
};

function applyEquippedTheme(themeId = 'original_pink') {
  const palette = THEMES_PALETTES[themeId] || THEMES_PALETTES.original_pink;
  Object.assign(THEME, palette);
  if (typeof document !== 'undefined' && document.body) {
    document.body.style.backgroundColor = THEME.bgPink;
  }
  if (typeof DashboardScreen !== 'undefined') {
    DashboardScreen.radialBlurCanvas = null;
  }
  if (typeof WorkdayScreen !== 'undefined') {
    WorkdayScreen.pausedBlurCanvas = null;
  }
}

// Responsive scaling helpers (maps virtual 1280x720 to any browser window)
const Viewport = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
  canvasW: 1280,
  canvasH: 720
};

function updateViewport() {
  const aspect = GameState.BASE_W / GameState.BASE_H;
  let w = windowWidth;
  let h = windowHeight;
  if (w / h > aspect) {
    w = h * aspect;
  } else {
    h = w / aspect;
  }
  Viewport.canvasW = Math.floor(w);
  Viewport.canvasH = Math.floor(h);
  Viewport.scale = Viewport.canvasW / GameState.BASE_W;
  resizeCanvas(Viewport.canvasW, Viewport.canvasH);
}

// Convert screen mouse coordinates to virtual 1280x720 coordinates
function getVirtualMouse() {
  return {
    x: mouseX / Viewport.scale,
    y: mouseY / Viewport.scale
  };
}

function isPointInRect(px, py, x, y, w, h) {
  return px >= x && px <= x + w && py >= y && py <= y + h;
}

// Draw a Procreate-style light-pink rectangular button
function drawPinkButton(x, y, w, h, label, options = {}) {
  const vm = getVirtualMouse();
  const hovered = isPointInRect(vm.x, vm.y, x, y, w, h);
  const {
    fillColor = THEME.buttonFill,
    hoverColor = THEME.buttonHover,
    borderColor = null,
    borderWeight = 1.5,
    textColor = THEME.textMauve,
    textSizeVal = 28,
    radius = 2,
    shadow = false
  } = options;

  push();
  if (shadow) {
    drawingContext.shadowColor = 'rgba(110, 71, 76, 0.16)';
    drawingContext.shadowBlur = 12;
    drawingContext.shadowOffsetY = 4;
  }

  if (hovered) {
    cursor(HAND);
    fill(hoverColor);
  } else {
    fill(fillColor);
  }

  if (borderColor) {
    stroke(borderColor);
    strokeWeight(borderWeight);
  } else {
    noStroke();
  }

  rect(x, y, w, h, radius);

  drawingContext.shadowColor = 'transparent';
  drawingContext.shadowBlur = 0;
  drawingContext.shadowOffsetY = 0;

  noStroke();
  fill(textColor);
  textFont('Quicksand');
  textStyle(BOLD);
  textSize(textSizeVal);
  textAlign(CENTER, CENTER);
  text(label, x + w / 2, y + h / 2 - 1);
  pop();

  return hovered;
}

// Draw yellow coin icon (matching top bar reference)
function drawCoinIcon(cx, cy, r = 14) {
  push();
  fill(THEME.coinGold);
  stroke(THEME.coinStroke);
  strokeWeight(1.5);
  ellipse(cx, cy, r * 2, r * 2);
  noFill();
  stroke('#FFF6B8');
  strokeWeight(1.5);
  arc(cx, cy, r * 1.3, r * 1.3, PI * 1.1, PI * 1.8);
  pop();
}

// Draw pink/red gem icon (matching top bar reference)
function drawGemIcon(cx, cy, size = 15) {
  push();
  translate(cx, cy);
  fill(THEME.gemPink);
  stroke(THEME.gemDark);
  strokeWeight(1.4);
  beginShape();
  vertex(-size * 0.6, -size * 0.45);
  vertex(size * 0.6, -size * 0.45);
  vertex(size * 0.95, 0);
  vertex(0, size * 0.95);
  vertex(-size * 0.95, 0);
  endShape(CLOSE);

  // Inner facet lines
  stroke('#FF8FA8');
  strokeWeight(1.1);
  line(-size * 0.6, -size * 0.45, -size * 0.25, 0);
  line(size * 0.6, -size * 0.45, size * 0.25, 0);
  line(-size * 0.95, 0, size * 0.95, 0);
  line(-size * 0.25, 0, 0, size * 0.95);
  line(size * 0.25, 0, 0, size * 0.95);
  pop();
}

// Draw hand-drawn style bubble tea cup illustration (matching Menu reference)
function drawBobaCupIllustration(cx, cy, scaleFactor = 1, liquidColor = '#E8C5A5', hasPearls = true) {
  push();
  translate(cx, cy);
  scale(scaleFactor);

  const cupStroke = '#E97A87';
  // Straw
  fill('#FDECEF');
  stroke(cupStroke);
  strokeWeight(2.2);
  rect(-5, -88, 12, 42, 2);

  // Cup body
  fill('#FFF5F7');
  beginShape();
  vertex(-42, -46);
  vertex(42, -46);
  vertex(31, 66);
  vertex(-31, 66);
  endShape(CLOSE);

  // Liquid fill inside cup
  noStroke();
  fill(liquidColor);
  beginShape();
  vertex(-38, -22);
  vertex(38, -22);
  vertex(29, 63);
  vertex(-29, 63);
  endShape(CLOSE);

  // Cup outline re-stroke
  noFill();
  stroke(cupStroke);
  strokeWeight(2.4);
  beginShape();
  vertex(-42, -46);
  vertex(42, -46);
  vertex(31, 66);
  vertex(-31, 66);
  endShape(CLOSE);

  // Curved bottom highlight
  arc(0, 64, 60, 14, 0, PI);

  // Lid
  fill('#FCE4E8');
  stroke(cupStroke);
  strokeWeight(2.4);
  ellipse(0, -46, 98, 14);

  // Ice cubes
  noFill();
  stroke(cupStroke);
  strokeWeight(1.5);
  rect(-22, 4, 15, 13, 2);
  rect(4, 9, 16, 14, 2);

  // Boba pearls at the bottom
  if (hasPearls) {
    fill('#F799A6');
    stroke(cupStroke);
    strokeWeight(1.6);
    const pearlPositions = [
      [-19, 52], [-6, 55], [7, 51], [20, 54],
      [-13, 42], [2, 44], [15, 41]
    ];
    for (const [px, py] of pearlPositions) {
      ellipse(px, py, 10, 10);
    }
  }
  pop();
}

// Draw the first-person bubble tea counter sketch background (matching 4th & 6th references)
function drawCounterBackground(dimmed = false) {
  push();
  background(THEME.bgPink);

  const lineCol = dimmed ? 'rgba(210, 138, 146, 0.45)' : 'rgba(216, 134, 144, 0.72)';
  stroke(lineCol);
  strokeWeight(2.5);
  noFill();

  // Counter horizon & back wall shelf
  line(0, 212, 1280, 212);
  line(0, 420, 1280, 420);

  // Back row: dispensers & bins (left to right)
  // Left shaker / sealer unit
  rect(18, 224, 108, 185, 4);
  // Large measuring pitcher
  beginShape();
  vertex(178, 336);
  vertex(338, 336);
  vertex(316, 560);
  vertex(200, 560);
  endShape(CLOSE);
  ellipse(258, 336, 160, 44);
  // Pitcher handle
  beginShape();
  vertex(335, 365);
  vertex(375, 380);
  vertex(365, 510);
  vertex(322, 520);
  endShape();

  // 3 Tea dispensers
  for (let i = 0; i < 3; i++) {
    const dx = 345 + i * 145;
    rect(dx, 240, 110, 175, 4);
    // Tap spout
    rect(dx + 42, 345, 26, 20, 2);
    line(dx + 55, 365, dx + 55, 392);
  }

  // 2 Slanted powder/tea bins
  for (let i = 0; i < 2; i++) {
    const bx = 785 + i * 160;
    rect(bx, 270, 132, 135, 4);
    line(bx, 345, bx + 132, 345);
  }

  // Straws holder on right
  rect(1182, 300, 82, 125, 4);
  for (let i = 0; i < 6; i++) {
    line(1196 + i * 11, 250, 1200 + i * 11, 300);
  }

  // Front counter: cups on bottom-left
  ellipse(68, 595, 92, 26);
  ellipse(68, 610, 88, 24);
  ellipse(185, 618, 86, 24);
  rect(144, 622, 82, 72, 4);

  // 2x2 Fruit bins
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const fx = 345 + c * 142;
      const fy = 455 + r * 118;
      quad(fx + 10, fy, fx + 125, fy, fx + 115, fy + 92, fx, fy + 92);
    }
  }

  // 2x3 Topping bins
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 3; c++) {
      const tx = 640 + c * 135;
      const ty = 455 + r * 118;
      quad(tx, ty, tx + 112, ty, tx + 132, ty + 92, tx + 20, ty + 92);
    }
  }

  // Ice & Sugar bins on far right
  quad(1055, 455, 1250, 455, 1270, 558, 1075, 558);
  quad(1080, 588, 1275, 588, 1275, 700, 1100, 700);
  pop();
}

// Draw toast notification if active
function drawToast() {
  if (GameState.toastTimer <= 0 || !GameState.toastMessage) return;
  GameState.toastTimer--;

  const alpha = GameState.toastTimer < 25 ? map(GameState.toastTimer, 0, 25, 0, 235) : 235;
  push();
  textFont('Quicksand');
  textStyle(BOLD);
  textSize(18);
  const tw = textWidth(GameState.toastMessage) + 48;
  const x = (GameState.BASE_W - tw) / 2;
  const y = GameState.BASE_H - 64;

  fill(253, 236, 239, alpha);
  stroke(140, 107, 110, alpha);
  strokeWeight(1.5);
  rect(x, y, tw, 40, 20);

  noStroke();
  fill(115, 75, 79, alpha);
  textAlign(CENTER, CENTER);
  text(GameState.toastMessage, GameState.BASE_W / 2, y + 20);
  pop();
}
