// Shop Management Dashboard (Procreate references 1 & 4)

const DashboardScreen = {
  // Layout rects in 1280x720 virtual space
  preOrderPanel: { x: 26, y: 136, w: 248, h: 332 },
  btnDuo: { x: 26, y: 496, w: 196, h: 88 },
  btnEye: { x: 16, y: 666, w: 46, h: 42 },

  btnMenu: { x: 1008, y: 170, w: 236, h: 112 },
  btnToppings: { x: 1008, y: 298, w: 236, h: 112 },
  btnUpgrade: { x: 1034, y: 426, w: 210, h: 82 },
  btnNewDay: { x: 962, y: 576, w: 276, h: 104 },
  btnSettings: { x: 350, y: 12, w: 36, h: 36 },

  draggingScrollbar: false,
  radialBlurCanvas: null,

  ensureRadialBlurLayer(sourceCanvas) {
    if (this.radialBlurCanvas) return;

    const off = document.createElement('canvas');
    off.width = GameState.BASE_W;
    off.height = GameState.BASE_H;
    const octx = off.getContext('2d');

    // Copy the just-drawn sharp cafe background with a soft blur
    octx.save();
    octx.filter = 'blur(6px)';
    octx.drawImage(sourceCanvas, 0, 0, GameState.BASE_W, GameState.BASE_H);
    octx.restore();

    // Mask out the center so the middle stays sharp and blur increases toward edges/corners
    octx.save();
    octx.globalCompositeOperation = 'destination-in';
    const maskGrad = octx.createRadialGradient(
      GameState.BASE_W / 2,
      GameState.BASE_H / 2,
      150,
      GameState.BASE_W / 2,
      GameState.BASE_H / 2,
      740
    );
    maskGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    maskGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.45)');
    maskGrad.addColorStop(1, 'rgba(0, 0, 0, 1)');
    octx.fillStyle = maskGrad;
    octx.fillRect(0, 0, GameState.BASE_W, GameState.BASE_H);
    octx.restore();

    this.radialBlurCanvas = off;
  },

  getMaxScroll() {
    const itemH = 74;
    const totalH = GameState.preOrders.length * itemH + 16;
    return Math.max(0, totalH - this.preOrderPanel.h);
  },

  drawTopBar() {
    push();
    noStroke();
    fill(THEME.topBarBg);
    rect(-1, -2, GameState.BASE_W + 2, 62);

    // Subtle bottom edge
    stroke('#F1CCD2');
    strokeWeight(1);
    line(0, 60, GameState.BASE_W, 60);

    // PlayerName & Lv.1
    noStroke();
    textFont('Quicksand');
    textStyle(BOLD);
    textAlign(LEFT, CENTER);

    fill(THEME.textBrown);
    textSize(30);
    const nameStr = GameState.player.name || 'PlayerName';
    text(nameStr, 18, 30);

    const nameW = textWidth(nameStr);
    fill(THEME.textMauve);
    textSize(25);
    text(`Lv.${GameState.player.level}`, Math.max(210, 36 + nameW), 31);

    // Coins pill
    const coinPillX = 618;
    const gemPillX = 838;
    const pillY = 10;
    const pillW = 200;
    const pillH = 40;

    fill(THEME.pillFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.2);
    rect(coinPillX, pillY, pillW, pillH, 20);
    rect(gemPillX, pillY, pillW, pillH, 20);

    drawCoinIcon(coinPillX + 24, pillY + 20, 14);
    drawGemIcon(gemPillX + 24, pillY + 20, 14);

    noStroke();
    fill(THEME.textBrown);
    textSize(22);
    textAlign(RIGHT, CENTER);
    text(String(GameState.player.coins), coinPillX + pillW - 18, pillY + 20);
    text(String(GameState.player.gems), gemPillX + pillW - 18, pillY + 20);

    // Day counter
    fill(THEME.textBrown);
    textSize(34);
    textAlign(RIGHT, CENTER);
    text(`Day ${GameState.player.day}`, GameState.BASE_W - 22, 30);

    // Compact Settings gear button
    const sb = this.btnSettings;
    const vm = getVirtualMouse();
    const sHov = isPointInRect(vm.x, vm.y, sb.x, sb.y, sb.w, sb.h);
    if (sHov) cursor(HAND);
    fill(sHov ? '#FFF5F7' : THEME.pillFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.2);
    ellipse(sb.x + sb.w / 2, sb.y + sb.h / 2, sb.w, sb.h);
    noStroke();
    fill(sHov ? THEME.textBrown : THEME.textMauve);
    textSize(20);
    textAlign(CENTER, CENTER);
    text('⚙', sb.x + sb.w / 2, sb.y + sb.h / 2 + 1);
    pop();
  },

  drawPreOrdersPanel() {
    const p = this.preOrderPanel;
    const vm = getVirtualMouse();
    push();

    // Soft blush-pink backing card behind Pre-Orders for clean visual hierarchy
    drawingContext.shadowColor = 'rgba(110, 71, 76, 0.14)';
    drawingContext.shadowBlur = 14;
    drawingContext.shadowOffsetY = 4;
    fill('#FDE8EC');
    stroke('#DFB5BD');
    strokeWeight(1.4);
    rect(p.x - 10, p.y - 38, p.w + 20, p.h + 50, 10);
    drawingContext.shadowColor = 'transparent';
    drawingContext.shadowBlur = 0;
    drawingContext.shadowOffsetY = 0;

    // Header label
    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(22);
    textAlign(CENTER, BOTTOM);
    text('Pre-Orders', p.x + p.w / 2, p.y - 8);

    // Panel background & border
    fill(THEME.panelFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.5);
    rect(p.x, p.y, p.w, p.h, 6);

    const maxScroll = this.getMaxScroll();
    GameState.preOrderScroll = constrain(GameState.preOrderScroll, 0, maxScroll);

    if (GameState.preOrders.length === 0) {
      noStroke();
      fill(THEME.textMauve);
      textSize(14);
      textAlign(CENTER, CENTER);
      text('All pre-orders\ncompleted! ✨', p.x + (p.w - 20) / 2, p.y + p.h / 2);
    } else {
      // Clip region for scrollable items
      const ctx = drawingContext;
      ctx.save();
      ctx.beginPath();
      ctx.rect(p.x + 2, p.y + 2, p.w - 26, p.h - 4);
      ctx.clip();

      const itemH = 74;
      for (let i = 0; i < GameState.preOrders.length; i++) {
        const order = GameState.preOrders[i];
        const iy = p.y + 10 + i * itemH - GameState.preOrderScroll;
        const cardX = p.x + 10;
        const cardW = p.w - 38;
        const cardH = 64;
        const hovered =
          !GameState.dashboardTransition.active &&
          isPointInRect(vm.x, vm.y, cardX, iy, cardW, cardH) &&
          isPointInRect(vm.x, vm.y, p.x, p.y, p.w - 24, p.h);

        if (hovered) cursor(HAND);

        fill(hovered ? '#FFFDFD' : '#FFF6F8');
        stroke(hovered ? THEME.textBrown : '#E7C2C8');
        strokeWeight(hovered ? 1.6 : 1.1);
        rect(cardX, iy, cardW, cardH, 6);

        noStroke();
        fill(THEME.textBrown);
        textAlign(LEFT, TOP);
        textSize(14);
        text(`${order.customer} • ${order.reward}c`, cardX + 8, iy + 8);

        fill(THEME.textMauve);
        textSize(12);
        text(order.drinkName, cardX + 8, iy + 27);

        fill('#C5939D');
        textSize(11);
        text(order.note, cardX + 8, iy + 44);
      }
      ctx.restore();
    }

    // Custom pink scrollbar (matching Procreate reference)
    const trackX = p.x + p.w - 15;
    const trackY = p.y + 16;
    const trackH = p.h - 32;
    noStroke();
    fill(THEME.scrollTrack);
    rect(trackX, trackY, 6, trackH, 3);

    const thumbH = maxScroll > 0 ? max(36, (p.h / (p.h + maxScroll)) * trackH) : trackH;
    const ratio = maxScroll > 0 ? GameState.preOrderScroll / maxScroll : 0;
    const thumbY = trackY + ratio * (trackH - thumbH);

    fill(THEME.scrollThumb);
    rect(trackX - 5, thumbY, 16, thumbH, 4);

    // 3 little grip lines on scrollbar thumb
    stroke('#E38B97');
    strokeWeight(1.4);
    const midY = thumbY + thumbH / 2;
    line(trackX - 1, midY - 6, trackX + 7, midY - 6);
    line(trackX - 1, midY, trackX + 7, midY);
    line(trackX - 1, midY + 6, trackX + 7, midY + 6);
    pop();
  },

  drawEyeToggle() {
    const e = this.btnEye;
    const vm = getVirtualMouse();
    const hovered = isPointInRect(vm.x, vm.y, e.x, e.y, e.w, e.h);
    if (hovered) cursor(HAND);

    push();
    translate(e.x + e.w / 2, e.y + e.h / 2);
    noFill();
    stroke(hovered ? THEME.textBrown : THEME.textMauve);
    strokeWeight(3);

    // Eye outline
    beginShape();
    vertex(-17, 0);
    bezierVertex(-8, -12, 8, -12, 17, 0);
    bezierVertex(8, 12, -8, 12, -17, 0);
    endShape();

    // Pupil
    ellipse(0, 0, 9, 9);

    // Slash when UI is visible (click to hide), no slash when UI is hidden (click to show)
    if (!GameState.uiHidden) {
      strokeWeight(3.4);
      line(-15, -13, 15, 13);
    }
    pop();
  },

  draw() {
    ShopArt.drawEmptyShopEnvironment();

    // Soft radial blur + subtle blush-pink vignette on background layer only
    if (!GameState.uiHidden) {
      this.ensureRadialBlurLayer(drawingContext.canvas);
      const ctx = drawingContext;
      ctx.save();
      ctx.drawImage(this.radialBlurCanvas, 0, 0, GameState.BASE_W, GameState.BASE_H);

      const vig = ctx.createRadialGradient(
        GameState.BASE_W / 2,
        GameState.BASE_H / 2,
        180,
        GameState.BASE_W / 2,
        GameState.BASE_H / 2,
        760
      );
      vig.addColorStop(0, 'rgba(253, 232, 236, 0.04)');
      vig.addColorStop(0.6, 'rgba(252, 213, 218, 0.18)');
      vig.addColorStop(1, 'rgba(251, 198, 204, 0.42)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, GameState.BASE_W, GameState.BASE_H);
      ctx.restore();
    }

    this.drawTopBar();

    // Periodically generate new pre-orders (up to 6 pending)
    if (!GameState.settingsModal && !GameState.dashboardTransition.active) {
      const dt = Math.min(deltaTime, 100) / 1000;
      GameState.preOrderSpawnTimer += dt;
      if (GameState.preOrderSpawnTimer >= 18) {
        GameState.preOrderSpawnTimer = 0;
        if (GameState.preOrders.length < 6) {
          const po = generatePreOrder();
          if (po) {
            GameState.preOrders.push(po);
            savePlayerSession();
          }
        }
      }
    }

    // Animate dashboard panels sliding away when New Day or Pre-Order is clicked
    let slideLeft = 0;
    let slideRight = 0;
    if (GameState.dashboardTransition.active) {
      GameState.dashboardTransition.progress += Math.min(deltaTime, 100) / 380;
      const t = constrain(GameState.dashboardTransition.progress, 0, 1);
      const ease = t * t * (3 - 2 * t);
      slideLeft = -340 * ease;
      slideRight = 360 * ease;
      if (t >= 1) {
        const mode = GameState.dashboardTransition.mode;
        const preOrder = GameState.dashboardTransition.preOrder;
        GameState.dashboardTransition.active = false;
        GameState.dashboardTransition.progress = 0;
        if (mode === 'preorder' && preOrder) {
          WorkdayScreen.startPreOrder(preOrder);
        } else {
          WorkdayScreen.startDay();
        }
        GameState.screen = SCREENS.WORKDAY;
        return;
      }
    }

    if (!GameState.uiHidden) {
      push();
      translate(slideLeft, 0);
      this.drawPreOrdersPanel();

      drawPinkButton(this.btnDuo.x, this.btnDuo.y, this.btnDuo.w, this.btnDuo.h, 'Duo', {
        fillColor: '#FDECEF',
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 32,
        radius: 8,
        shadow: true
      });
      pop();

      push();
      translate(slideRight, 0);
      drawPinkButton(this.btnMenu.x, this.btnMenu.y, this.btnMenu.w, this.btnMenu.h, 'Menu', {
        fillColor: '#FDECEF',
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 36,
        radius: 8,
        shadow: true
      });

      drawPinkButton(this.btnToppings.x, this.btnToppings.y, this.btnToppings.w, this.btnToppings.h, 'Toppings', {
        fillColor: '#FDECEF',
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 28,
        radius: 8,
        shadow: true
      });

      drawPinkButton(this.btnUpgrade.x, this.btnUpgrade.y, this.btnUpgrade.w, this.btnUpgrade.h, 'Upgrade', {
        fillColor: '#FDECEF',
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 25,
        radius: 8,
        shadow: true
      });

      drawPinkButton(this.btnNewDay.x, this.btnNewDay.y, this.btnNewDay.w, this.btnNewDay.h, 'New Day', {
        fillColor: '#FFF3F5',
        hoverColor: '#FFFFFF',
        borderColor: THEME.textBrown,
        borderWeight: 2.2,
        textColor: THEME.textBrown,
        textSizeVal: 34,
        radius: 10,
        shadow: true
      });
      pop();
    }

    this.drawEyeToggle();

    if (GameState.settingsModal) {
      this.drawSettingsModal();
    }
  },

  drawSettingsModal() {
    push();
    noStroke();
    fill(110, 71, 76, 75);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 420;
    const mh = GameState.confirmReset ? 270 : 250;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(mx, my, mw, mh, 10);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(26);
    textAlign(CENTER, TOP);
    text(GameState.confirmReset ? 'Reset Progress?' : 'Settings', GameState.BASE_W / 2, my + 24);

    if (GameState.confirmReset) {
      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(16);
      text('This will reset your Day, Level, Coins,\nand unlocked drinks back to Day 1.', GameState.BASE_W / 2, my + 78);

      drawPinkButton(mx + 44, my + 165, 155, 46, 'Confirm Reset', {
        fillColor: '#FAD2DC',
        borderColor: '#C95A72',
        borderWeight: 1.6,
        textColor: '#8B2E43',
        textSizeVal: 17,
        radius: 6
      });
      drawPinkButton(mx + 221, my + 165, 155, 46, 'Cancel', {
        borderColor: THEME.borderMauve,
        borderWeight: 1.4,
        textColor: THEME.textBrown,
        textSizeVal: 17,
        radius: 6
      });
    } else {
      drawPinkButton(mx + 70, my + 78, mw - 140, 46, 'Reset Progress', {
        fillColor: '#FADDE2',
        borderColor: '#C97A8B',
        borderWeight: 1.5,
        textColor: '#8B3A4B',
        textSizeVal: 18,
        radius: 6
      });
      drawPinkButton(mx + 70, my + 136, mw - 140, 44, 'Log Out', {
        borderColor: THEME.borderMauve,
        borderWeight: 1.4,
        textColor: THEME.textBrown,
        textSizeVal: 17,
        radius: 6
      });
      drawPinkButton(mx + mw / 2 - 55, my + 194, 110, 34, 'Close', {
        textSizeVal: 15,
        radius: 17
      });
    }
    pop();
  },

  handleMousePressed(vx, vy) {
    if (GameState.settingsModal) {
      const mw = 420;
      const mh = GameState.confirmReset ? 270 : 250;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;

      if (GameState.confirmReset) {
        if (isPointInRect(vx, vy, mx + 44, my + 165, 155, 46)) {
          resetCurrentPlayerProgress();
          showToast('Progress reset to Day 1!');
          return;
        }
        if (isPointInRect(vx, vy, mx + 221, my + 165, 155, 46)) {
          GameState.confirmReset = false;
          return;
        }
      } else {
        if (isPointInRect(vx, vy, mx + 70, my + 78, mw - 140, 46)) {
          GameState.confirmReset = true;
          return;
        }
        if (isPointInRect(vx, vy, mx + 70, my + 136, mw - 140, 44)) {
          savePlayerSession();
          GameState.settingsModal = false;
          GameState.screen = SCREENS.WELCOME;
          return;
        }
        if (
          isPointInRect(vx, vy, mx + mw / 2 - 55, my + 194, 110, 34) ||
          !isPointInRect(vx, vy, mx, my, mw, mh)
        ) {
          GameState.settingsModal = false;
          return;
        }
      }
      return;
    }

    // Settings gear button
    if (isPointInRect(vx, vy, this.btnSettings.x, this.btnSettings.y, this.btnSettings.w, this.btnSettings.h)) {
      GameState.settingsModal = true;
      GameState.confirmReset = false;
      return;
    }

    // Eye toggle works regardless of UI hidden state
    if (isPointInRect(vx, vy, this.btnEye.x, this.btnEye.y, this.btnEye.w, this.btnEye.h)) {
      GameState.uiHidden = !GameState.uiHidden;
      return;
    }

    if (GameState.uiHidden) return;

    // Scrollbar drag
    const p = this.preOrderPanel;
    if (isPointInRect(vx, vy, p.x + p.w - 28, p.y, 28, p.h)) {
      this.draggingScrollbar = true;
      this.updateScrollFromY(vy);
      return;
    }

    // Clickable Pre-Order items
    if (isPointInRect(vx, vy, p.x, p.y, p.w - 24, p.h)) {
      const itemH = 74;
      for (let i = 0; i < GameState.preOrders.length; i++) {
        const iy = p.y + 10 + i * itemH - GameState.preOrderScroll;
        if (isPointInRect(vx, vy, p.x + 10, iy, p.w - 38, 64)) {
          if (!GameState.dashboardTransition.active) {
            GameState.dashboardTransition.active = true;
            GameState.dashboardTransition.progress = 0;
            GameState.dashboardTransition.mode = 'preorder';
            GameState.dashboardTransition.preOrder = GameState.preOrders[i];
          }
          return;
        }
      }
    }

    if (isPointInRect(vx, vy, this.btnDuo.x, this.btnDuo.y, this.btnDuo.w, this.btnDuo.h)) {
      showToast('Duo mode is not active in this single-player prototype yet!');
    } else if (isPointInRect(vx, vy, this.btnMenu.x, this.btnMenu.y, this.btnMenu.w, this.btnMenu.h)) {
      GameState.selectedDrink = null;
      GameState.screen = SCREENS.MENU;
    } else if (isPointInRect(vx, vy, this.btnToppings.x, this.btnToppings.y, this.btnToppings.w, this.btnToppings.h)) {
      GameState.screen = SCREENS.TOPPINGS;
    } else if (isPointInRect(vx, vy, this.btnUpgrade.x, this.btnUpgrade.y, this.btnUpgrade.w, this.btnUpgrade.h)) {
      GameState.screen = SCREENS.UPGRADE;
    } else if (isPointInRect(vx, vy, this.btnNewDay.x, this.btnNewDay.y, this.btnNewDay.w, this.btnNewDay.h)) {
      if (!GameState.dashboardTransition.active) {
        GameState.dashboardTransition.active = true;
        GameState.dashboardTransition.progress = 0;
        GameState.dashboardTransition.mode = 'day';
        GameState.dashboardTransition.preOrder = null;
      }
    }
  },

  updateScrollFromY(vy) {
    const p = this.preOrderPanel;
    const trackY = p.y + 16;
    const trackH = p.h - 32;
    const ratio = constrain((vy - trackY - 21) / (trackH - 42), 0, 1);
    GameState.preOrderScroll = ratio * this.getMaxScroll();
  },

  handleMouseDragged(vx, vy) {
    if (this.draggingScrollbar) {
      this.updateScrollFromY(vy);
    }
  },

  handleMouseReleased() {
    this.draggingScrollbar = false;
  },

  handleWheel(deltaY, vx, vy) {
    if (GameState.uiHidden) return;
    const p = this.preOrderPanel;
    if (isPointInRect(vx, vy, p.x, p.y, p.w, p.h)) {
      GameState.preOrderScroll = constrain(GameState.preOrderScroll + deltaY * 0.45, 0, this.getMaxScroll());
    }
  }
};
