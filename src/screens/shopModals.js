// Toppings & Upgrade Screens (matching Menu header + card grid aesthetic)

const ShopModalsScreen = {
  btnBack: { x: 38, y: 34, w: 68, h: 64 },
  headerH: 120,

  drawShell(title) {
    background(THEME.bgPink);

    noStroke();
    fill('#FDEFEF');
    rect(0, this.headerH, GameState.BASE_W, GameState.BASE_H - this.headerH);

    MenuScreen.drawBackArrow(this.btnBack);

    noStroke();
    fill(THEME.buttonFill);
    rect(174, 31, 260, 72, 2);
    fill(THEME.textMauve);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(38);
    textAlign(CENTER, CENTER);
    text(title, 174 + 130, 31 + 35);

    // Show Coins pill on top-right for easy reference
    fill(THEME.pillFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.2);
    rect(1035, 44, 210, 42, 21);
    drawCoinIcon(1062, 65, 14);
    noStroke();
    fill(THEME.textBrown);
    textSize(22);
    textAlign(RIGHT, CENTER);
    text(`${GameState.player.coins} Coins`, 1226, 65);

    stroke('#9E7279');
    strokeWeight(1.4);
    line(18, this.headerH, GameState.BASE_W - 22, this.headerH);
  },

  getGridCardRect(index) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const startX = 110;
    const startY = 165;
    const cardW = 320;
    const cardH = 238;
    const gapX = 50;
    const gapY = 34;
    return {
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH
    };
  },

  drawToppings() {
    push();
    this.drawShell('Toppings');

    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      const item = TOPPINGS_DATA[i];
      const r = this.getGridCardRect(i);
      const unlocked = GameState.unlockedToppings.includes(item.id);

      fill('#FDE8EC');
      stroke('#E6BCC3');
      strokeWeight(2.5);
      rect(r.x, r.y, r.w, r.h, 4);

      // Cute topping bowl preview
      fill('#FFF7F9');
      stroke('#D79AA4');
      strokeWeight(2);
      ellipse(r.x + r.w / 2, r.y + 84, 78, 52);
      fill(item.color);
      noStroke();
      ellipse(r.x + r.w / 2, r.y + 80, 56, 32);

      fill(THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(20);
      textAlign(CENTER, TOP);
      text(item.name, r.x + r.w / 2, r.y + 122);

      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(13);
      text(item.desc, r.x + 20, r.y + 150, r.w - 40);

      const btnLabel = unlocked ? 'Unlocked' : `Unlock (${item.cost}c)`;
      drawPinkButton(r.x + 70, r.y + r.h - 48, r.w - 140, 34, btnLabel, {
        fillColor: unlocked ? '#F5DCE0' : THEME.buttonFill,
        borderColor: unlocked ? '#D7B0B7' : THEME.borderMauve,
        borderWeight: 1.4,
        textColor: unlocked ? '#9B757D' : THEME.textBrown,
        textSizeVal: 15,
        radius: 4
      });
    }
    pop();
  },

  drawUpgrade() {
    push();
    this.drawShell('Upgrade');

    for (let i = 0; i < UPGRADES_DATA.length; i++) {
      const upg = UPGRADES_DATA[i];
      const r = this.getGridCardRect(i);
      const level = GameState.upgrades[upg.id] || 1;
      const isMax = level >= upg.maxLevel;
      const cost = upg.baseCost * level;

      fill('#FDE8EC');
      stroke('#E6BCC3');
      strokeWeight(2.5);
      rect(r.x, r.y, r.w, r.h, 4);

      // Level badge
      fill('#F9DFE3');
      stroke(THEME.borderMauve);
      strokeWeight(1.2);
      rect(r.x + r.w / 2 - 48, r.y + 24, 96, 30, 15);
      noStroke();
      fill(THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(15);
      textAlign(CENTER, CENTER);
      text(`Lv.${level} / ${upg.maxLevel}`, r.x + r.w / 2, r.y + 39);

      fill(THEME.textBrown);
      textSize(21);
      textAlign(CENTER, TOP);
      text(upg.name, r.x + r.w / 2, r.y + 76);

      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(14);
      text(upg.desc, r.x + 24, r.y + 114, r.w - 48);

      const btnLabel = isMax ? 'Max Level' : `Upgrade (${cost}c)`;
      drawPinkButton(r.x + 56, r.y + r.h - 54, r.w - 112, 38, btnLabel, {
        fillColor: isMax ? '#F5DCE0' : THEME.buttonFill,
        borderColor: isMax ? '#D7B0B7' : THEME.borderMauve,
        borderWeight: 1.4,
        textColor: isMax ? '#9B757D' : THEME.textBrown,
        textSizeVal: 16,
        radius: 4
      });
    }
    pop();
  },

  handleMousePressed(vx, vy) {
    if (isPointInRect(vx, vy, this.btnBack.x, this.btnBack.y, this.btnBack.w, this.btnBack.h)) {
      GameState.screen = SCREENS.DASHBOARD;
      return;
    }

    if (GameState.screen === SCREENS.TOPPINGS) {
      for (let i = 0; i < TOPPINGS_DATA.length; i++) {
        const item = TOPPINGS_DATA[i];
        const r = this.getGridCardRect(i);
        if (isPointInRect(vx, vy, r.x + 70, r.y + r.h - 48, r.w - 140, 34)) {
          if (GameState.unlockedToppings.includes(item.id)) {
            showToast(`${item.name} is already unlocked!`);
          } else if (GameState.player.coins >= item.cost) {
            GameState.player.coins -= item.cost;
            GameState.unlockedToppings.push(item.id);
            savePlayerSession();
            showToast(`Unlocked ${item.name}!`);
          } else {
            showToast(`Need ${item.cost} Coins to unlock ${item.name}.`);
          }
          return;
        }
      }
    } else if (GameState.screen === SCREENS.UPGRADE) {
      for (let i = 0; i < UPGRADES_DATA.length; i++) {
        const upg = UPGRADES_DATA[i];
        const r = this.getGridCardRect(i);
        if (isPointInRect(vx, vy, r.x + 56, r.y + r.h - 54, r.w - 112, 38)) {
          const level = GameState.upgrades[upg.id] || 1;
          if (level >= upg.maxLevel) {
            showToast(`${upg.name} is already at Max Level!`);
            return;
          }
          const cost = upg.baseCost * level;
          if (GameState.player.coins >= cost) {
            GameState.player.coins -= cost;
            GameState.upgrades[upg.id] = level + 1;
            savePlayerSession();
            showToast(`Upgraded ${upg.name} to Lv.${level + 1}!`);
          } else {
            showToast(`Need ${cost} Coins to upgrade.`);
          }
          return;
        }
      }
    }
  }
};
