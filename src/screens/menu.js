// Menu Screen (Procreate reference 2)

const MenuScreen = {
  btnBack: { x: 38, y: 34, w: 68, h: 64 },
  sidebarW: 132,
  headerH: 120,
  tabH: 90,
  menuScroll: 0,
  draggingScrollbar: false,
  dragStartY: 0,
  dragStartScroll: 0,

  getMaxScroll() {
    const drinks = DRINKS_DATA[GameState.selectedCategory] || [];
    const totalRows = Math.ceil(drinks.length / 3);
    if (totalRows <= 2) return 0;
    const contentBottom = 165 + (totalRows - 1) * (248 + 36) + 248 + 28;
    return Math.max(0, contentBottom - GameState.BASE_H);
  },

  getScrollbarMetrics() {
    const maxScroll = this.getMaxScroll();
    if (maxScroll <= 0) return null;
    const trackX = GameState.BASE_W - 22;
    const trackY = this.headerH + 22;
    const trackW = 10;
    const trackH = GameState.BASE_H - this.headerH - 44;
    const viewH = GameState.BASE_H - this.headerH;
    const thumbH = Math.max(48, Math.round(trackH * (viewH / (viewH + maxScroll))));
    const thumbY = trackY + ((trackH - thumbH) * (this.menuScroll / maxScroll));
    return { trackX, trackY, trackW, trackH, thumbH, thumbY, maxScroll };
  },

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
      y: startY + row * (cardH + gapY) - this.menuScroll,
      w: cardW,
      h: cardH
    };
  },

  draw() {
    push();
    // Top & sidebar base pink
    background(THEME.bgPink);

    // Main content area
    noStroke();
    fill(THEME.activeTab);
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
    text(t('menu_title'), 174 + 106, 31 + 35);

    // Coins pill in top-right header
    fill(THEME.pillFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.2);
    rect(1035, 44, 210, 42, 21);
    drawCoinIcon(1062, 65, 14);
    noStroke();
    fill(THEME.textBrown);
    textSize(22);
    textAlign(RIGHT, CENTER);
    text(t('lb_coins_suffix', { coins: GameState.player.coins }), 1226, 65);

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
        fill(THEME.activeTab);
        rect(4, ty + 1, this.sidebarW + 2, this.tabH - 2, 10, 0, 0, 10);
      } else if (hovered) {
        noStroke();
        fill(THEME.bgLightPink);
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
        const catLabel = tData(cat);
        textSize(catLabel.includes(' ') && catLabel.length > 10 ? 18 : 20);
        textAlign(CENTER, CENTER);
        if (I18N.lang === 'en' && cat === 'Seasonal Drinks') {
          text('Seasonal\nDrinks', this.sidebarW / 2, ty + this.tabH / 2);
        } else if (I18N.lang === 'en' && cat === 'Specialty Drinks') {
          text('Specialty\nDrinks', this.sidebarW / 2, ty + this.tabH / 2);
        } else {
          text(catLabel, this.sidebarW / 2, ty + this.tabH / 2);
        }
      }
    }

    // Scrollable 3-column grid of drink cards (clipped to main content area)
    const drinks = DRINKS_DATA[GameState.selectedCategory] || [];
    const maxScroll = this.getMaxScroll();
    this.menuScroll = constrain(this.menuScroll, 0, maxScroll);

    const ctx = drawingContext;
    ctx.save();
    ctx.beginPath();
    ctx.rect(this.sidebarW, this.headerH, GameState.BASE_W - this.sidebarW, GameState.BASE_H - this.headerH);
    ctx.clip();

    const inViewport = isPointInRect(
      vm.x,
      vm.y,
      this.sidebarW,
      this.headerH,
      GameState.BASE_W - this.sidebarW,
      GameState.BASE_H - this.headerH
    );

    for (let i = 0; i < drinks.length; i++) {
      const r = this.getCardRect(i);
      if (r.y + r.h < this.headerH || r.y > GameState.BASE_H) continue;
      const drink = drinks[i];
      const hovered =
        drink &&
        inViewport &&
        !this.draggingScrollbar &&
        !GameState.selectedDrink &&
        !GameState.pendingUnlockDrink &&
        isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);

      if (hovered) cursor(HAND);

      fill(hovered ? THEME.buttonHover : THEME.buttonFill);
      stroke(THEME.borderMauve);
      strokeWeight(2.5);
      rect(r.x, r.y, r.w, r.h, 2);

      if (drink) {
        const isLocked = !isDrinkUnlocked(drink.id);

        noStroke();
        fill(isLocked ? '#C29BA3' : THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(18);
        textAlign(CENTER, TOP);
        text(tData(drink.name), r.x + r.w / 2, r.y + 12);

        drawBobaCupIllustration(
          r.x + r.w / 2,
          r.y + r.h / 2 + 20,
          0.92,
          drink.liquidColor,
          (drink.topping && drink.topping.toLowerCase().includes('pearl')) || drink.topping === 'Crystal Boba'
        );

        // Reward badge at bottom of unlocked cards
        if (!isLocked) {
          fill(THEME.textMauve);
          textSize(12);
          textAlign(CENTER, BOTTOM);
          text(t('menu_reward', { price: drink.price }), r.x + r.w / 2, r.y + r.h - 8);
        }

        if (isLocked) {
          // Soft frosted overlay + cute lock icon + unlock price badge
          fill(253, 232, 236, 178);
          noStroke();
          rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4, 2);

          const lx = r.x + r.w / 2;
          const ly = r.y + r.h / 2 - 12;
          noFill();
          stroke(THEME.textBrown);
          strokeWeight(3);
          arc(lx, ly - 10, 22, 22, PI, TWO_PI);
          fill('#FCE7EA');
          rect(lx - 15, ly - 10, 30, 24, 4);
          fill(THEME.textBrown);
          noStroke();
          ellipse(lx, ly + 2, 6, 6);

          const canAfford = GameState.player.coins >= (drink.unlockCost || 0);
          fill(canAfford ? '#FDECEF' : '#F3D6DB');
          stroke(canAfford ? THEME.textBrown : THEME.borderMauve);
          strokeWeight(1.4);
          rect(lx - 72, ly + 26, 144, 30, 15);
          noStroke();
          fill(canAfford ? THEME.textBrown : '#9B757D');
          textSize(14);
          textAlign(CENTER, CENTER);
          text(t('menu_unlock_btn', { cost: drink.unlockCost }), lx, ly + 41);

          fill('#A8727E');
          textSize(12);
          text(t('menu_sells_for', { price: drink.price }), lx, ly + 70);
        }
      }
    }

    ctx.restore();

    // Subtle right-side scrollbar when category has > 6 drinks
    const sb = this.getScrollbarMetrics();
    if (sb) {
      const sbHovered =
        !GameState.selectedDrink &&
        !GameState.pendingUnlockDrink &&
        isPointInRect(vm.x, vm.y, sb.trackX - 6, sb.trackY, sb.trackW + 12, sb.trackH);
      if (sbHovered || this.draggingScrollbar) cursor(HAND);

      noStroke();
      fill(THEME.buttonFill);
      rect(sb.trackX, sb.trackY, sb.trackW, sb.trackH, 5);
      fill(this.draggingScrollbar || sbHovered ? THEME.textBrown : THEME.borderMauve);
      rect(sb.trackX, sb.thumbY, sb.trackW, sb.thumbH, 5);
    }

    // Recipe detail modal when an unlocked drink card is clicked
    if (GameState.selectedDrink) {
      this.drawRecipeModal(GameState.selectedDrink);
    }

    // Unlock confirmation modal when a locked drink card is clicked
    if (GameState.pendingUnlockDrink) {
      this.drawUnlockModal(GameState.pendingUnlockDrink);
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
    text(tData(drink.name), mx + 210, my + 32, mw - 235);

    fill(THEME.textMauve);
    textSize(16);
    text(t('menu_recipe_base', { tea: tData(drink.teaBase) }), mx + 210, my + 95);
    text(
      `${t('menu_recipe_milk', { val: drink.milk ? t('yes_word') : t('no_word') })}   •   ${t('menu_recipe_fruit', { val: tData(drink.fruit || 'None') })}`,
      mx + 210,
      my + 122
    );
    text(t('menu_recipe_topping', { val: tData(drink.topping || 'None') }), mx + 210, my + 149);
    text(`${tData(drink.temp)}   •   ${t('menu_recipe_reward', { price: drink.price })}`, mx + 210, my + 176);

    fill('#9E6B76');
    textStyle(NORMAL);
    textSize(14);
    text(drink.description, mx + 210, my + 212, mw - 235);

    drawPinkButton(mx + mw - 140, my + mh - 58, 112, 38, t('close_word'), {
      borderColor: THEME.borderMauve,
      borderWeight: 1.4,
      textSizeVal: 18,
      radius: 4
    });
    pop();
  },

  drawUnlockModal(drink) {
    push();
    noStroke();
    fill(110, 71, 76, 75);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 500;
    const mh = 320;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(mx, my, mw, mh, 8);

    drawBobaCupIllustration(mx + 105, my + 165, 1.05, drink.liquidColor, true);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(23);
    textAlign(LEFT, TOP);
    text(t('confirm_unlock_title', { name: tData(drink.name) }), mx + 195, my + 30, mw - 220);

    fill(THEME.textMauve);
    textSize(15);
    text(t('menu_recipe_base', { tea: tData(drink.teaBase) }), mx + 195, my + 92);
    text(
      `${t('menu_recipe_fruit', { val: tData(drink.fruit || 'None') })}   •   ${t('menu_recipe_topping', { val: tData(drink.topping || 'None') })}`,
      mx + 195,
      my + 118
    );
    text(t('menu_recipe_reward', { price: drink.price }), mx + 195, my + 144);

    fill('#9E6B76');
    textStyle(NORMAL);
    textSize(14);
    text(drink.description, mx + 195, my + 178, mw - 220);

    const canAfford = GameState.player.coins >= (drink.unlockCost || 0);
    drawPinkButton(mx + 195, my + mh - 62, 170, 40, t('menu_unlock_btn', { cost: drink.unlockCost }), {
      fillColor: canAfford ? '#FDECEF' : '#F2D3D8',
      borderColor: canAfford ? THEME.textBrown : THEME.borderMauve,
      borderWeight: 1.6,
      textColor: canAfford ? THEME.textBrown : '#9B757D',
      textSizeVal: 16,
      radius: 6
    });
    drawPinkButton(mx + mw - 118, my + mh - 62, 92, 40, t('cancel_btn'), {
      borderColor: THEME.borderMauve,
      borderWeight: 1.4,
      textSizeVal: 15,
      radius: 6
    });
    pop();
  },

  handleMousePressed(vx, vy) {
    if (GameState.pendingUnlockDrink) {
      const mw = 500;
      const mh = 320;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;

      if (isPointInRect(vx, vy, mx + 195, my + mh - 62, 170, 40)) {
        if (purchaseDrink(GameState.pendingUnlockDrink)) {
          GameState.pendingUnlockDrink = null;
        }
        return;
      }
      if (
        isPointInRect(vx, vy, mx + mw - 118, my + mh - 62, 92, 40) ||
        !isPointInRect(vx, vy, mx, my, mw, mh)
      ) {
        GameState.pendingUnlockDrink = null;
      }
      return;
    }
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
      MusicPlayer.playClick();
      this.menuScroll = 0;
      this.draggingScrollbar = false;
      GameState.screen = SCREENS.DASHBOARD;
      return;
    }

    // Category tabs
    for (let i = 0; i < MENU_CATEGORIES.length; i++) {
      const ty = this.headerH + i * this.tabH;
      if (isPointInRect(vx, vy, 0, ty, this.sidebarW, this.tabH)) {
        MusicPlayer.playClick();
        GameState.selectedCategory = MENU_CATEGORIES[i];
        this.menuScroll = 0;
        this.draggingScrollbar = false;
        return;
      }
    }

    // Scrollbar click / drag
    const sb = this.getScrollbarMetrics();
    if (sb && isPointInRect(vx, vy, sb.trackX - 8, sb.trackY, sb.trackW + 16, sb.trackH)) {
      if (vy >= sb.thumbY && vy <= sb.thumbY + sb.thumbH) {
        this.draggingScrollbar = true;
        this.dragStartY = vy;
        this.dragStartScroll = this.menuScroll;
      } else {
        const clickRatio = constrain((vy - sb.trackY - sb.thumbH / 2) / Math.max(1, sb.trackH - sb.thumbH), 0, 1);
        this.menuScroll = clickRatio * sb.maxScroll;
        this.draggingScrollbar = true;
        this.dragStartY = vy;
        this.dragStartScroll = this.menuScroll;
      }
      return;
    }

    // Drink cards (clipped to viewport)
    if (!isPointInRect(vx, vy, this.sidebarW, this.headerH, GameState.BASE_W - this.sidebarW, GameState.BASE_H - this.headerH)) {
      return;
    }
    const drinks = DRINKS_DATA[GameState.selectedCategory] || [];
    for (let i = 0; i < drinks.length; i++) {
      const r = this.getCardRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        MusicPlayer.playClick();
        const drink = drinks[i];
        if (!isDrinkUnlocked(drink.id)) {
          GameState.pendingUnlockDrink = drink;
        } else {
          GameState.selectedDrink = drink;
        }
        return;
      }
    }
  },

  handleWheel(delta, vx, vy) {
    if (GameState.selectedDrink || GameState.pendingUnlockDrink) return;
    const maxScroll = this.getMaxScroll();
    if (maxScroll <= 0) return;
    if (vx >= this.sidebarW && vy >= this.headerH) {
      this.menuScroll = constrain(this.menuScroll + delta * 0.7, 0, maxScroll);
    }
  },

  handleMouseDragged(vx, vy) {
    if (!this.draggingScrollbar) return;
    const sb = this.getScrollbarMetrics();
    if (sb && sb.trackH > sb.thumbH) {
      const dy = vy - this.dragStartY;
      const scrollDelta = (dy / (sb.trackH - sb.thumbH)) * sb.maxScroll;
      this.menuScroll = constrain(this.dragStartScroll + scrollDelta, 0, sb.maxScroll);
    }
  },

  handleMouseReleased() {
    this.draggingScrollbar = false;
  }
};
