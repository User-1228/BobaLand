// Menu Screen (Procreate reference 2)

const MenuScreen = {
  btnBack: { x: 38, y: 34, w: 68, h: 64 },
  sidebarW: 132,
  headerH: 120,
  tabH: 90,

  drawBackArrow(btn) {
    const vm = getVirtualMouse();
    const hovered = isPointInRect(vm.x, vm.y, btn.x, btn.y, btn.w, btn.h);
    if (hovered) cursor(HAND);

    push();
    const cx = btn.x + btn.w / 2;
    const cy = btn.y + btn.h / 2;
    fill(hovered ? THEME.textBrown : '#C4909C');
    noStroke();
    beginShape();
    vertex(cx - 24, cy);
    vertex(cx + 22, cy - 22);
    vertex(cx + 8, cy);
    vertex(cx + 22, cy + 22);
    endShape(CLOSE);
    pop();
  },

  getCardRect(index) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const startX = 200;
    const startY = 165;
    const cardW = 266;
    const cardH = 248;
    const gapX = 110;
    const gapY = 36;
    return {
      x: startX + col * (cardW + gapX),
      y: startY + row * (cardH + gapY),
      w: cardW,
      h: cardH
    };
  },

  draw() {
    push();
    // Top & sidebar base pink
    background(THEME.bgPink);

    // Main content area (lightest blush)
    noStroke();
    fill('#FDEFEF');
    rect(this.sidebarW, this.headerH, GameState.BASE_W - this.sidebarW, GameState.BASE_H - this.headerH);

    // Header: Back arrow + "Menu" badge
    this.drawBackArrow(this.btnBack);

    noStroke();
    fill(THEME.buttonFill);
    rect(174, 31, 212, 72, 2);
    fill(THEME.textMauve);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(40);
    textAlign(CENTER, CENTER);
    text('Menu', 174 + 106, 31 + 35);

    // Horizontal & vertical divider lines
    stroke('#9E7279');
    strokeWeight(1.4);
    line(18, this.headerH, GameState.BASE_W - 22, this.headerH);
    line(this.sidebarW, 98, this.sidebarW, GameState.BASE_H - 36);

    // Left category tabs
    const vm = getVirtualMouse();
    for (let i = 0; i < 6; i++) {
      const ty = this.headerH + i * this.tabH;
      const cat = MENU_CATEGORIES[i] || null;
      const isSelected = cat && cat === GameState.selectedCategory;
      const hovered = cat && isPointInRect(vm.x, vm.y, 0, ty, this.sidebarW, this.tabH);

      if (hovered) cursor(HAND);

      if (isSelected) {
        noStroke();
        fill('#FDEFEF');
        rect(4, ty + 1, this.sidebarW + 2, this.tabH - 2, 10, 0, 0, 10);
      } else if (hovered) {
        noStroke();
        fill('#FCDCE0');
        rect(4, ty + 1, this.sidebarW - 5, this.tabH - 2);
      }

      // Horizontal tab separator
      stroke('#9E7279');
      strokeWeight(1.2);
      line(18, ty + this.tabH, this.sidebarW, ty + this.tabH);

      if (cat) {
        noStroke();
        fill(isSelected ? THEME.textBrown : THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(cat.includes(' ') && cat.length > 10 ? 18 : 22);
        textAlign(CENTER, CENTER);
        if (cat === 'Seasonal Drinks') {
          text('Seasonal\nDrinks', this.sidebarW / 2, ty + this.tabH / 2);
        } else if (cat === 'Specialty Drinks') {
          text('Specialty\nDrinks', this.sidebarW / 2, ty + this.tabH / 2);
        } else {
          text(cat, this.sidebarW / 2, ty + this.tabH / 2);
        }
      }
    }

    // 3x2 grid of drink cards
    const drinks = DRINKS_DATA[GameState.selectedCategory] || [];
    for (let i = 0; i < 6; i++) {
      const r = this.getCardRect(i);
      const drink = drinks[i] || null;
      const hovered = drink && !GameState.selectedDrink && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);

      if (hovered) cursor(HAND);

      fill(hovered ? '#FFF7F9' : '#FDE8EC');
      stroke('#E6BCC3');
      strokeWeight(2.5);
      rect(r.x, r.y, r.w, r.h, 2);

      if (drink) {
        const isLocked = (drink.unlockLevel || 1) > (GameState.player.level || 1);

        noStroke();
        fill(isLocked ? '#C29BA3' : THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(18);
        textAlign(CENTER, TOP);
        text(drink.name, r.x + r.w / 2, r.y + 12);

        drawBobaCupIllustration(
          r.x + r.w / 2,
          r.y + r.h / 2 + 24,
          0.95,
          drink.liquidColor,
          (drink.topping && drink.topping.toLowerCase().includes('pearl')) || drink.topping === 'Crystal Boba'
        );

        if (isLocked) {
          // Soft frosted overlay + cute lock icon + level badge
          fill(253, 232, 236, 175);
          noStroke();
          rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 2);

          const lx = r.x + r.w / 2;
          const ly = r.y + r.h / 2 - 4;
          noFill();
          stroke(THEME.textBrown);
          strokeWeight(3);
          arc(lx, ly - 10, 22, 22, PI, TWO_PI);
          fill('#FCE7EA');
          rect(lx - 15, ly - 10, 30, 24, 4);
          fill(THEME.textBrown);
          noStroke();
          ellipse(lx, ly + 2, 6, 6);

          fill('#F9DFE3');
          stroke(THEME.borderMauve);
          strokeWeight(1.2);
          rect(lx - 66, ly + 28, 132, 28, 14);
          noStroke();
          fill(THEME.textBrown);
          textSize(13);
          textAlign(CENTER, CENTER);
          text(`Unlocks at Lv.${drink.unlockLevel}`, lx, ly + 42);
        }
      }
    }

    // Recipe detail modal when a drink card is clicked
    if (GameState.selectedDrink) {
      this.drawRecipeModal(GameState.selectedDrink);
    }

    pop();
  },

  drawRecipeModal(drink) {
    push();
    noStroke();
    fill(110, 71, 76, 70);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 520;
    const mh = 340;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(mx, my, mw, mh, 6);

    drawBobaCupIllustration(mx + 115, my + 185, 1.15, drink.liquidColor, true);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(24);
    textAlign(LEFT, TOP);
    text(drink.name, mx + 210, my + 32, mw - 235);

    fill(THEME.textMauve);
    textSize(16);
    text(`Tea Base: ${drink.teaBase}`, mx + 210, my + 95);
    text(`Milk: ${drink.milk ? 'Yes' : 'No'}   •   Fruit: ${drink.fruit || 'None'}`, mx + 210, my + 122);
    text(`Topping: ${drink.topping || 'None'}`, mx + 210, my + 149);
    text(`Temp: ${drink.temp}   •   Price: ${drink.price} Coins`, mx + 210, my + 176);

    fill('#9E6B76');
    textStyle(NORMAL);
    textSize(14);
    text(drink.description, mx + 210, my + 212, mw - 235);

    drawPinkButton(mx + mw - 140, my + mh - 58, 112, 38, 'Close', {
      borderColor: THEME.borderMauve,
      borderWeight: 1.4,
      textSizeVal: 18,
      radius: 4
    });
    pop();
  },

  handleMousePressed(vx, vy) {
    if (GameState.selectedDrink) {
      const mw = 520;
      const mh = 340;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;
      if (
        isPointInRect(vx, vy, mx + mw - 140, my + mh - 58, 112, 38) ||
        !isPointInRect(vx, vy, mx, my, mw, mh)
      ) {
        GameState.selectedDrink = null;
      }
      return;
    }

    if (isPointInRect(vx, vy, this.btnBack.x, this.btnBack.y, this.btnBack.w, this.btnBack.h)) {
      GameState.screen = SCREENS.DASHBOARD;
      return;
    }

    // Category tabs
    for (let i = 0; i < MENU_CATEGORIES.length; i++) {
      const ty = this.headerH + i * this.tabH;
      if (isPointInRect(vx, vy, 0, ty, this.sidebarW, this.tabH)) {
        GameState.selectedCategory = MENU_CATEGORIES[i];
        return;
      }
    }

    // Drink cards
    const drinks = DRINKS_DATA[GameState.selectedCategory] || [];
    for (let i = 0; i < drinks.length && i < 6; i++) {
      const r = this.getCardRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        const drink = drinks[i];
        if ((drink.unlockLevel || 1) > (GameState.player.level || 1)) {
          showToast(`Reach Lv.${drink.unlockLevel} to unlock ${drink.name}!`);
        } else {
          GameState.selectedDrink = drink;
        }
        return;
      }
    }
  }
};
