// Shop Management Dashboard (Procreate references 1 & 4)

const DashboardScreen = {
  // Layout rects in 1280x720 virtual space (original style, slightly shorter from bottom)
  leaderboardPanel: { x: 26, y: 148, w: 248, h: 256 },
  btnDuo: { x: 26, y: 440, w: 196, h: 88 },
  btnEye: { x: 16, y: 666, w: 46, h: 42 },

  btnMenu: { x: 1008, y: 148, w: 236, h: 106 },
  btnUpgrade: { x: 1008, y: 268, w: 236, h: 106 },
  btnShop: { x: 1034, y: 388, w: 210, h: 80 },
  btnNewDay: { x: 962, y: 500, w: 276, h: 100 },
  btnSettings: { x: 350, y: 12, w: 36, h: 36 },

  leaderboardScroll: 0,
  leaderboardFetched: false,
  draggingScrollbar: false,
  radialBlurCanvas: null,

  ensureRadialBlurLayer(sourceCanvas) {
    if (this.radialBlurCanvas) return;

    const off = document.createElement('canvas');
    off.width = GameState.BASE_W;
    off.height = GameState.BASE_H;
    const octx = off.getContext('2d');

    // Copy the just-drawn sharp cafe background with a soft blur (with downscale fallback for Safari)
    const small = document.createElement('canvas');
    small.width = Math.floor(GameState.BASE_W / 4);
    small.height = Math.floor(GameState.BASE_H / 4);
    const sctx = small.getContext('2d');
    sctx.drawImage(sourceCanvas, 0, 0, small.width, small.height);

    octx.save();
    if ('filter' in octx) {
      octx.filter = 'blur(10px)';
    }
    octx.drawImage(small, 0, 0, GameState.BASE_W, GameState.BASE_H);
    octx.restore();

    // Mask out the center so the middle stays sharp and blur increases toward edges/corners
    octx.save();
    octx.globalCompositeOperation = 'destination-in';
    const maskGrad = octx.createRadialGradient(
      GameState.BASE_W / 2,
      GameState.BASE_H / 2,
      140,
      GameState.BASE_W / 2,
      GameState.BASE_H / 2,
      680
    );
    maskGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    maskGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.72)');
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

    // PlayerName
    noStroke();
    textFont('Quicksand');
    textStyle(BOLD);
    textAlign(LEFT, CENTER);

    fill(THEME.textBrown);
    textSize(30);
    const nameStr = GameState.player.name || 'PlayerName';
    text(nameStr, 18, 30);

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
    text(t('hud_day', { day: GameState.player.day }), GameState.BASE_W - 22, 30);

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

  getMaxScroll() {
    const entries = (typeof LeaderboardScreen !== 'undefined' && LeaderboardScreen.entries) || [];
    const totalH = entries.length * 58 + 16;
    return Math.max(0, totalH - this.leaderboardPanel.h);
  },

  drawLeaderboardPanel() {
    const p = this.leaderboardPanel;
    const vm = getVirtualMouse();

    if (
      !this.leaderboardFetched &&
      typeof LeaderboardScreen !== 'undefined' &&
      !LeaderboardScreen.loading &&
      typeof FirebaseService !== 'undefined' &&
      FirebaseService.isAvailable()
    ) {
      this.leaderboardFetched = true;
      LeaderboardScreen.refresh();
    }

    push();

    // Soft blush-pink backing card behind Leaderboard
    drawingContext.shadowColor = 'rgba(110, 71, 76, 0.14)';
    drawingContext.shadowBlur = 14;
    drawingContext.shadowOffsetY = 4;
    fill(THEME.panelFill);
    stroke(THEME.borderMauve);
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
    text('Leaderboard'.replace('Leaderboard', t('dash_leaderboard')), p.x + p.w / 2, p.y - 8);

    // Panel background & border
    fill(THEME.panelFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.5);
    rect(p.x, p.y, p.w, p.h, 6);

    const entries = (typeof LeaderboardScreen !== 'undefined' && LeaderboardScreen.entries) || [];
    const isLoading = typeof LeaderboardScreen !== 'undefined' && LeaderboardScreen.loading;
    const maxScroll = this.getMaxScroll();
    this.leaderboardScroll = constrain(this.leaderboardScroll, 0, maxScroll);

    if (isLoading && entries.length === 0) {
      noStroke();
      fill(THEME.textMauve);
      textSize(14);
      textAlign(CENTER, CENTER);
      text(t('lb_loading'), p.x + (p.w - 20) / 2, p.y + p.h / 2);
    } else if (entries.length === 0) {
      noStroke();
      fill(THEME.textMauve);
      textSize(14);
      textAlign(CENTER, CENTER);
      text(t('lb_empty'), p.x + (p.w - 20) / 2, p.y + p.h / 2);
    } else {
      // Clip region for scrollable rankings
      const ctx = drawingContext;
      ctx.save();
      ctx.beginPath();
      ctx.rect(p.x + 2, p.y + 2, p.w - 26, p.h - 4);
      ctx.clip();

      const itemH = 58;
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        const iy = p.y + 10 + i * itemH - this.leaderboardScroll;
        const cardX = p.x + 10;
        const cardW = p.w - 38;
        const cardH = 50;
        const isMe = GameState.currentUid && entry.uid === GameState.currentUid;
        const hovered =
          !GameState.dashboardTransition.active &&
          isPointInRect(vm.x, vm.y, cardX, iy, cardW, cardH) &&
          isPointInRect(vm.x, vm.y, p.x, p.y, p.w - 24, p.h);

        if (hovered) cursor(HAND);

        fill(isMe ? THEME.buttonHover : hovered ? '#FFFDFD' : '#FFF6F8');
        stroke(isMe || hovered ? THEME.textBrown : '#E7C2C8');
        strokeWeight(isMe || hovered ? 1.5 : 1.1);
        rect(cardX, iy, cardW, cardH, 6);

        noStroke();
        const rankCol =
          entry.rank === 1 ? '#D99B26' : entry.rank === 2 ? '#8E99A2' : entry.rank === 3 ? '#B8734B' : THEME.textBrown;
        fill(rankCol);
        textAlign(LEFT, TOP);
        textSize(14);
        text(`#${entry.rank}`, cardX + 8, iy + 7);

        fill(THEME.textBrown);
        text(`${entry.username || 'Player'}${isMe ? t('you_tag') : ''}`, cardX + 38, iy + 7);

        fill(THEME.textMauve);
        textSize(12);
        text(t('lb_day_coins', { day: entry.day || 1 }), cardX + 8, iy + 27);

        fill(THEME.textBrown);
        textAlign(RIGHT, TOP);
        text(t('lb_coins_suffix', { coins: entry.coins || 0 }), cardX + cardW - 8, iy + 27);
      }
      ctx.restore();
    }

    // Small sliding knob scrollbar
    const trackX = p.x + p.w - 13;
    const trackY = p.y + 14;
    const trackH = p.h - 28;
    noStroke();
    fill(THEME.scrollTrack);
    rect(trackX, trackY, 4, trackH, 2);

    const knobH = 22;
    const ratio = maxScroll > 0 ? this.leaderboardScroll / maxScroll : 0;
    const thumbY = trackY + ratio * (trackH - knobH);

    fill(THEME.scrollThumb);
    stroke('#E38B97');
    strokeWeight(1.2);
    rect(trackX - 4, thumbY, 12, knobH, 6);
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
        150,
        GameState.BASE_W / 2,
        GameState.BASE_H / 2,
        740
      );
      vig.addColorStop(0, 'rgba(255, 250, 245, 0.08)');
      vig.addColorStop(0.55, 'rgba(255, 245, 245, 0.22)');
      vig.addColorStop(1, THEME.bgPink + '77');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, GameState.BASE_W, GameState.BASE_H);
      ctx.restore();
    }

    this.drawTopBar();

    // Animate dashboard panels sliding away when New Day is clicked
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
      this.drawLeaderboardPanel();

      drawPinkButton(this.btnDuo.x, this.btnDuo.y, this.btnDuo.w, this.btnDuo.h, t('dash_duo'), {
        fillColor: THEME.panelFill,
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
      drawPinkButton(this.btnMenu.x, this.btnMenu.y, this.btnMenu.w, this.btnMenu.h, t('dash_menu'), {
        fillColor: THEME.panelFill,
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 36,
        radius: 8,
        shadow: true
      });

      drawPinkButton(this.btnUpgrade.x, this.btnUpgrade.y, this.btnUpgrade.w, this.btnUpgrade.h, t('dash_upgrade'), {
        fillColor: THEME.panelFill,
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 30,
        radius: 8,
        shadow: true
      });

      drawPinkButton(this.btnShop.x, this.btnShop.y, this.btnShop.w, this.btnShop.h, t('dash_shop'), {
        fillColor: THEME.panelFill,
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 26,
        radius: 8,
        shadow: true
      });

      drawPinkButton(this.btnNewDay.x, this.btnNewDay.y, this.btnNewDay.w, this.btnNewDay.h, t('dash_new_day'), {
        fillColor: THEME.buttonHover,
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
    if (typeof TutorialModal !== 'undefined' && TutorialModal.isOpen) {
      TutorialModal.draw();
    } else if (!GameState.settingsModal && !GameState.welcomeTutorialSeen && typeof TutorialModal !== 'undefined') {
      TutorialModal.drawWelcomePopup(this.btnSettings);
    }
  },

  drawSettingsModal() {
    push();
    noStroke();
    fill(110, 71, 76, 75);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 420;
    const mh = GameState.confirmReset ? 270 : 476;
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
    text(GameState.confirmReset ? t('settings_reset_title') : t('settings_title'), GameState.BASE_W / 2, my + 24);

    if (GameState.confirmReset) {
      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(16);
      text(t('settings_reset_desc'), GameState.BASE_W / 2, my + 78);

      drawPinkButton(mx + 44, my + 165, 155, 46, t('settings_confirm_reset'), {
        fillColor: '#FAD2DC',
        borderColor: '#C95A72',
        borderWeight: 1.6,
        textColor: '#8B2E43',
        textSizeVal: 17,
        radius: 6
      });
      drawPinkButton(mx + 221, my + 165, 155, 46, t('settings_cancel'), {
        borderColor: THEME.borderMauve,
        borderWeight: 1.4,
        textColor: THEME.textBrown,
        textSizeVal: 17,
        radius: 6
      });
    } else {
      const musicOn = typeof MusicPlayer !== 'undefined' ? MusicPlayer.musicEnabled : true;
      const sfxOn = typeof MusicPlayer !== 'undefined' ? MusicPlayer.sfxEnabled : true;

      drawPinkButton(mx + 60, my + 74, mw - 120, 44, musicOn ? t('settings_music_on') : t('settings_music_off'), {
        fillColor: musicOn ? '#E7F4E8' : '#F3DCE1',
        borderColor: musicOn ? '#6D9E6D' : THEME.borderMauve,
        borderWeight: 1.5,
        textColor: musicOn ? '#356635' : THEME.textBrown,
        textSizeVal: 16,
        radius: 6
      });
      drawPinkButton(mx + 60, my + 128, mw - 120, 44, sfxOn ? t('settings_sfx_on') : t('settings_sfx_off'), {
        fillColor: sfxOn ? '#E7F4E8' : '#F3DCE1',
        borderColor: sfxOn ? '#6D9E6D' : THEME.borderMauve,
        borderWeight: 1.5,
        textColor: sfxOn ? '#356635' : THEME.textBrown,
        textSizeVal: 16,
        radius: 6
      });
      drawPinkButton(mx + 60, my + 182, mw - 120, 44, `${t('settings_language')}  ${this.langDropdownOpen ? '▴' : '▾'}`, {
        fillColor: this.langDropdownOpen ? '#FFF0F3' : '#FFF7F9',
        borderColor: this.langDropdownOpen ? '#8C5B65' : THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 16,
        radius: 6
      });
      drawPinkButton(mx + 60, my + 240, mw - 120, 44, t('settings_tutorial'), {
        fillColor: '#FFF7F9',
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 16,
        radius: 6
      });
      drawPinkButton(mx + 60, my + 294, mw - 120, 44, t('settings_reset_btn'), {
        fillColor: '#FADDE2',
        borderColor: '#C97A8B',
        borderWeight: 1.5,
        textColor: '#8B3A4B',
        textSizeVal: 17,
        radius: 6
      });
      drawPinkButton(mx + 60, my + 348, mw - 120, 44, t('settings_logout'), {
        borderColor: THEME.borderMauve,
        borderWeight: 1.4,
        textColor: THEME.textBrown,
        textSizeVal: 17,
        radius: 6
      });
      drawPinkButton(mx + mw / 2 - 55, my + 414, 110, 36, t('settings_close'), {
        textSizeVal: 15,
        radius: 18
      });

      if (this.langDropdownOpen) {
        const vm = getVirtualMouse();
        const isEn = typeof I18N === 'undefined' || I18N.lang === 'en';
        const dd = { x: mx + 60, y: my + 230, w: mw - 120, h: 80 };
        const opt1 = { x: dd.x + 6, y: dd.y + 6, w: dd.w - 12, h: 32 };
        const opt2 = { x: dd.x + 6, y: dd.y + 42, w: dd.w - 12, h: 32 };
        const hov1 = isPointInRect(vm.x, vm.y, opt1.x, opt1.y, opt1.w, opt1.h);
        const hov2 = isPointInRect(vm.x, vm.y, opt2.x, opt2.y, opt2.w, opt2.h);
        if (hov1 || hov2) cursor(HAND);

        push();
        drawingContext.shadowColor = 'rgba(130, 80, 92, 0.16)';
        drawingContext.shadowBlur = 12;
        drawingContext.shadowOffsetY = 4;
        fill('#FFF7F9');
        stroke('#CE9AA4');
        strokeWeight(1.5);
        rect(dd.x, dd.y, dd.w, dd.h, 8);
        pop();

        const drawLangOpt = (r, label, selected, hovered) => {
          push();
          noStroke();
          if (selected) {
            fill('#F7DCE2');
            rect(r.x, r.y, r.w, r.h, 6);
          } else if (hovered) {
            fill('#FDECEF');
            rect(r.x, r.y, r.w, r.h, 6);
          }
          fill(selected ? '#734B4F' : '#9B6B76');
          textFont('Quicksand');
          textStyle(selected ? BOLD : NORMAL);
          textSize(15);
          textAlign(LEFT, CENTER);
          text(label, r.x + 14, r.y + r.h / 2);
          if (selected) {
            textAlign(RIGHT, CENTER);
            text('✓', r.x + r.w - 14, r.y + r.h / 2);
          }
          pop();
        };

        drawLangOpt(opt1, 'English', isEn, hov1);
        drawLangOpt(opt2, '简体中文', !isEn, hov2);
      }
    }
    pop();
  },

  handleMousePressed(vx, vy) {
    if (typeof TutorialModal !== 'undefined' && TutorialModal.isOpen) {
      TutorialModal.handleMousePressed(vx, vy);
      return;
    }
    if (!GameState.settingsModal && !GameState.welcomeTutorialSeen && typeof TutorialModal !== 'undefined') {
      TutorialModal.handleWelcomePopupClick(vx, vy);
      return;
    }
    if (GameState.settingsModal) {
      const mw = 420;
      const mh = GameState.confirmReset ? 270 : 476;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;

      if (GameState.confirmReset) {
        if (isPointInRect(vx, vy, mx + 44, my + 165, 155, 46)) {
          MusicPlayer.playClick();
          resetCurrentPlayerProgress();
          showToast(t('toast_reset_done'));
          return;
        }
        if (isPointInRect(vx, vy, mx + 221, my + 165, 155, 46)) {
          MusicPlayer.playClick();
          GameState.confirmReset = false;
          return;
        }
      } else {
        if (this.langDropdownOpen) {
          const dd = { x: mx + 60, y: my + 230, w: mw - 120, h: 80 };
          const opt1 = { x: dd.x + 6, y: dd.y + 6, w: dd.w - 12, h: 32 };
          const opt2 = { x: dd.x + 6, y: dd.y + 42, w: dd.w - 12, h: 32 };
          const curLang = typeof I18N !== 'undefined' ? I18N.lang : 'en';

          if (isPointInRect(vx, vy, opt1.x, opt1.y, opt1.w, opt1.h)) {
            MusicPlayer.playClick();
            if (curLang !== 'en') I18N.setLanguage('en');
            this.langDropdownOpen = false;
            return;
          }
          if (isPointInRect(vx, vy, opt2.x, opt2.y, opt2.w, opt2.h)) {
            MusicPlayer.playClick();
            if (curLang !== 'zh') I18N.setLanguage('zh');
            this.langDropdownOpen = false;
            return;
          }
          if (isPointInRect(vx, vy, mx + 60, my + 182, mw - 120, 44)) {
            MusicPlayer.playClick();
            this.langDropdownOpen = false;
            return;
          }
          this.langDropdownOpen = false;
          return;
        }
        if (isPointInRect(vx, vy, mx + 60, my + 74, mw - 120, 44)) {
          if (typeof MusicPlayer !== 'undefined') {
            MusicPlayer.setMusicEnabled(!MusicPlayer.musicEnabled);
            MusicPlayer.playClick();
          }
          return;
        }
        if (isPointInRect(vx, vy, mx + 60, my + 128, mw - 120, 44)) {
          if (typeof MusicPlayer !== 'undefined') {
            MusicPlayer.setSfxEnabled(!MusicPlayer.sfxEnabled);
            MusicPlayer.playClick();
          }
          return;
        }
        if (isPointInRect(vx, vy, mx + 60, my + 182, mw - 120, 44)) {
          MusicPlayer.playClick();
          this.langDropdownOpen = !this.langDropdownOpen;
          return;
        }
        if (isPointInRect(vx, vy, mx + 60, my + 240, mw - 120, 44)) {
          MusicPlayer.playClick();
          this.langDropdownOpen = false;
          GameState.settingsModal = false;
          if (typeof TutorialModal !== 'undefined') {
            TutorialModal.open();
          }
          return;
        }
        if (isPointInRect(vx, vy, mx + 60, my + 294, mw - 120, 44)) {
          MusicPlayer.playClick();
          GameState.confirmReset = true;
          return;
        }
        if (isPointInRect(vx, vy, mx + 60, my + 348, mw - 120, 44)) {
          MusicPlayer.playClick();
          if (typeof FirebaseService !== 'undefined') {
            FirebaseService.logOut();
          } else {
            savePlayerSession();
          }
          GameState.settingsModal = false;
          GameState.screen = SCREENS.WELCOME;
          return;
        }
        if (
          isPointInRect(vx, vy, mx + mw / 2 - 55, my + 414, 110, 36) ||
          !isPointInRect(vx, vy, mx, my, mw, mh)
        ) {
          MusicPlayer.playClick();
          this.langDropdownOpen = false;
          GameState.settingsModal = false;
          return;
        }
      }
      return;
    }

    // Settings gear button
    if (isPointInRect(vx, vy, this.btnSettings.x, this.btnSettings.y, this.btnSettings.w, this.btnSettings.h)) {
      MusicPlayer.playClick();
      this.langDropdownOpen = false;
      GameState.settingsModal = true;
      GameState.confirmReset = false;
      return;
    }

    // Eye toggle works regardless of UI hidden state
    if (isPointInRect(vx, vy, this.btnEye.x, this.btnEye.y, this.btnEye.w, this.btnEye.h)) {
      MusicPlayer.playClick();
      GameState.uiHidden = !GameState.uiHidden;
      return;
    }

    if (GameState.uiHidden) return;

    // Leaderboard panel scrollbar drag or click to open full LeaderboardScreen
    const p = this.leaderboardPanel;
    if (isPointInRect(vx, vy, p.x + p.w - 28, p.y, 28, p.h)) {
      this.draggingScrollbar = true;
      this.updateScrollFromY(vy);
      return;
    }
    if (isPointInRect(vx, vy, p.x - 10, p.y - 38, p.w + 20, p.h + 50)) {
      MusicPlayer.playClick();
      LeaderboardScreen.open();
      return;
    }

    if (isPointInRect(vx, vy, this.btnDuo.x, this.btnDuo.y, this.btnDuo.w, this.btnDuo.h)) {
      MusicPlayer.playClick();
      DuoScreen.open();
    } else if (isPointInRect(vx, vy, this.btnMenu.x, this.btnMenu.y, this.btnMenu.w, this.btnMenu.h)) {
      MusicPlayer.playClick();
      GameState.selectedDrink = null;
      GameState.screen = SCREENS.MENU;
    } else if (isPointInRect(vx, vy, this.btnUpgrade.x, this.btnUpgrade.y, this.btnUpgrade.w, this.btnUpgrade.h)) {
      MusicPlayer.playClick();
      GameState.screen = SCREENS.UPGRADE;
    } else if (isPointInRect(vx, vy, this.btnShop.x, this.btnShop.y, this.btnShop.w, this.btnShop.h)) {
      MusicPlayer.playClick();
      GameState.screen = SCREENS.SHOP;
    } else if (isPointInRect(vx, vy, this.btnNewDay.x, this.btnNewDay.y, this.btnNewDay.w, this.btnNewDay.h)) {
      MusicPlayer.playClick();
      if (!GameState.dashboardTransition.active) {
        GameState.dashboardTransition.active = true;
        GameState.dashboardTransition.progress = 0;
        GameState.dashboardTransition.mode = 'day';
        GameState.dashboardTransition.preOrder = null;
      }
    }
  },

  updateScrollFromY(vy) {
    const p = this.leaderboardPanel;
    const trackY = p.y + 14;
    const trackH = p.h - 28;
    const knobH = 22;
    const ratio = constrain((vy - trackY - knobH / 2) / Math.max(1, trackH - knobH), 0, 1);
    this.leaderboardScroll = ratio * this.getMaxScroll();
  },

  handleMouseDragged(vx, vy) {
    if (typeof TutorialModal !== 'undefined' && TutorialModal.handleMouseDragged(vx, vy)) {
      return;
    }
    if (this.draggingScrollbar) {
      this.updateScrollFromY(vy);
    }
  },

  handleMouseReleased() {
    if (typeof TutorialModal !== 'undefined') {
      TutorialModal.handleMouseReleased();
    }
    this.draggingScrollbar = false;
  },

  handleWheel(deltaY, vx, vy) {
    if (typeof TutorialModal !== 'undefined' && TutorialModal.isOpen) {
      TutorialModal.handleWheel(deltaY, vx, vy);
      return;
    }
    if (GameState.uiHidden) return;
    const p = this.leaderboardPanel;
    if (isPointInRect(vx, vy, p.x, p.y, p.w, p.h)) {
      this.leaderboardScroll = constrain(this.leaderboardScroll + deltaY * 0.45, 0, this.getMaxScroll());
    }
  }
};
