// First-Time Welcome Popup & Permanent Scrollable Tutorial Handbook (BobaLand)

const TutorialModal = {
  isOpen: false,
  scrollY: 0,
  maxScroll: 0,
  draggingKnob: false,
  dragOffsetY: 0,

  modalRect: { x: 150, y: 50, w: 980, h: 620 },

  open() {
    this.isOpen = true;
    this.scrollY = 0;
    this.draggingKnob = false;
  },

  close() {
    this.isOpen = false;
    this.draggingKnob = false;
  },

  getViewportRect() {
    const m = this.modalRect;
    return { x: m.x + 26, y: m.y + 84, w: m.w - 66, h: m.h - 152 };
  },

  getScrollbarRect() {
    const vp = this.getViewportRect();
    return { x: vp.x + vp.w + 14, y: vp.y + 4, w: 12, h: vp.h - 8 };
  },

  getKnobRect() {
    const sb = this.getScrollbarRect();
    if (this.maxScroll <= 0) {
      return { x: sb.x - 3, y: sb.y, w: 18, h: 40 };
    }
    const knobH = 44;
    const ratio = constrain(this.scrollY / this.maxScroll, 0, 1);
    const ky = sb.y + ratio * (sb.h - knobH);
    return { x: sb.x - 3, y: ky, w: 18, h: knobH };
  },

  getWelcomeBtnRect() {
    return { x: GameState.BASE_W / 2 - 130, y: 472, w: 260, h: 46 };
  },

  // ── First-Time Welcome Popup + Arrow to Settings ────────────────────────────
  drawWelcomePopup(btnSettingsRect) {
    const vm = getVirtualMouse();

    push();
    // Soft backdrop scrim
    noStroke();
    fill(90, 55, 62, 108);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    // Highlight the Settings gear button on top of the scrim
    if (btnSettingsRect) {
      const sx = btnSettingsRect.x + btnSettingsRect.w / 2;
      const sy = btnSettingsRect.y + btnSettingsRect.h / 2;
      const pulse = 1 + 0.09 * sin(millis() * 0.006);

      noFill();
      stroke('#FFE8A3');
      strokeWeight(4);
      ellipse(sx, sy, (btnSettingsRect.w + 18) * pulse, (btnSettingsRect.h + 18) * pulse);
      stroke('#FFFFFF');
      strokeWeight(2);
      ellipse(sx, sy, btnSettingsRect.w + 8, btnSettingsRect.h + 8);

      // Re-draw crisp Settings button over scrim
      drawPinkButton(
        btnSettingsRect.x,
        btnSettingsRect.y,
        btnSettingsRect.w,
        btnSettingsRect.h,
        '⚙',
        {
          fillColor: '#FFF5F7',
          borderColor: '#8C5B65',
          borderWeight: 2,
          textSizeVal: 24,
          radius: 25
        }
      );

      // Curved pointer arrow from top-left of popup directly toward Settings button
      const tx = sx + 12;
      const ty = sy + btnSettingsRect.h / 2 + 12;
      stroke('#FFF5E1');
      strokeWeight(3.6);
      noFill();
      beginShape();
      vertex(430, 190);
      bezierVertex(426, 132, 404, 92, tx, ty);
      endShape();

      // Arrowhead aimed directly at the center of the Settings gear
      fill('#FFF5E1');
      noStroke();
      push();
      translate(tx, ty);
      rotate(Math.atan2(sy - ty, sx - tx));
      triangle(10, 0, -6, -7, -6, 7);
      pop();

      // Small pill label along the arrow
      fill('#FFF7F9');
      stroke('#CE9AA4');
      strokeWeight(1.5);
      rect(424, 108, 152, 30, 15);
      noStroke();
      fill('#734B4F');
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(13);
      textAlign(CENTER, CENTER);
      text(t('welcome_tut_arrow'), 500, 123);
    }

    // Main Welcome card
    const mw = 560;
    const mh = 356;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2 + 12;

    drawingContext.save();
    drawingContext.shadowColor = 'rgba(110, 62, 74, 0.25)';
    drawingContext.shadowBlur = 22;
    drawingContext.shadowOffsetY = 8;
    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2.4);
    rect(mx, my, mw, mh, 18);
    drawingContext.restore();

    // Decorative inner header band
    noStroke();
    fill('#FAD4DC');
    rect(mx + 2, my + 2, mw - 4, 66, 16, 16, 0, 0);

    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(28);
    textAlign(CENTER, CENTER);
    text(t('welcome_tut_title'), GameState.BASE_W / 2, my + 36);

    // Body copy (wrapped cleanly for both EN & ZH)
    fill('#7D535B');
    textStyle(BOLD);
    textSize(17.5);
    textAlign(CENTER, TOP);
    text(t('welcome_tut_line1'), mx + 36, my + 92, mw - 72);

    textStyle(NORMAL);
    textSize(16);
    text(t('welcome_tut_line3'), mx + 36, my + 152, mw - 72);

    fill('#8F5662');
    textStyle(BOLD);
    textSize(16.5);
    text(t('welcome_tut_line4'), mx + 36, my + 226, mw - 72);

    const btn = this.getWelcomeBtnRect();
    const hov = isPointInRect(vm.x, vm.y, btn.x, btn.y, btn.w, btn.h);
    if (hov) cursor(HAND);

    drawPinkButton(btn.x, btn.y, btn.w, btn.h, t('welcome_tut_btn'), {
      fillColor: '#FFF5F7',
      hoverColor: '#FFFFFF',
      borderColor: '#B57B87',
      borderWeight: 2,
      textColor: THEME.textBrown,
      textSizeVal: 17,
      radius: 23
    });

    pop();
  },

  handleWelcomePopupClick(vx, vy) {
    const btn = this.getWelcomeBtnRect();
    if (isPointInRect(vx, vy, btn.x, btn.y, btn.w, btn.h)) {
      if (typeof MusicPlayer !== 'undefined') MusicPlayer.playClick();
      GameState.welcomeTutorialSeen = true;
      if (typeof savePlayerSession === 'function') {
        savePlayerSession();
      }
      return true;
    }
    // Consume clicks while welcome popup is active so player dismisses it intentionally
    return true;
  },

  // ── Text Wrapping Helper ────────────────────────────────────────────────────
  wrapLines(str, maxW, fontSize = 13) {
    const s = String(str || '');
    textFont('Quicksand');
    textSize(fontSize);
    const out = [];
    for (const para of s.split('\n')) {
      if (!para) {
        out.push('');
        continue;
      }
      // If text has spaces (English), wrap by words; otherwise (Chinese) wrap by chars
      const hasSpaces = para.includes(' ');
      if (hasSpaces) {
        const words = para.split(' ');
        let line = '';
        for (const w of words) {
          const test = line ? `${line} ${w}` : w;
          if (textWidth(test) > maxW && line) {
            out.push(line);
            line = w;
          } else {
            line = test;
          }
        }
        if (line) out.push(line);
      } else {
        let line = '';
        for (const ch of para) {
          const test = line + ch;
          if (textWidth(test) > maxW && line) {
            out.push(line);
            line = ch;
          } else {
            line = test;
          }
        }
        if (line) out.push(line);
      }
    }
    return out;
  },

  // ── Mini Equipment Vector Icons (Section C) ─────────────────────────────────
  drawMiniIcon(kind, cx, cy) {
    push();
    translate(cx, cy);
    if (kind === 'cups') {
      fill('#FAD2DC');
      stroke('#B57B87');
      strokeWeight(1.5);
      quad(-10, -8, 10, -8, 7, 11, -7, 11);
      fill('#FFF7F9');
      ellipse(0, -8, 20, 5);
    } else if (kind === 'clear') {
      noFill();
      stroke('#B57B87');
      strokeWeight(1.6);
      ellipse(0, 0, 20, 20);
      line(-7, -7, 7, 7);
      line(7, -7, -7, 7);
    } else if (kind === 'tea') {
      fill('#D8967B');
      stroke('#8F5C48');
      strokeWeight(1.4);
      rect(-9, -10, 18, 20, 4);
      fill('#FFF5F7');
      noStroke();
      rect(-6, -3, 12, 8, 2);
    } else if (kind === 'ice') {
      fill('#E0F4FF');
      stroke('#8CBBD4');
      strokeWeight(1.4);
      rect(-10, -9, 11, 11, 2);
      rect(-1, -1, 11, 11, 2);
    } else if (kind === 'sugar') {
      fill('#FFF9FA');
      stroke('#C98995');
      strokeWeight(1.4);
      rect(-10, -7, 20, 17, 4);
      fill('#F7B9C3');
      rect(-11, -11, 22, 5, 2);
    } else if (kind === 'fruit') {
      fill('#F46B7D');
      noStroke();
      ellipse(0, 2, 18, 18);
      fill('#7BC47F');
      triangle(-6, -7, 6, -7, 0, -2);
    } else if (kind === 'toppings') {
      fill('#5C3A3E');
      noStroke();
      ellipse(-5, 4, 7, 7);
      ellipse(5, 4, 7, 7);
      ellipse(0, -4, 7, 7);
    } else if (kind === 'milk') {
      fill('#FFFFFF');
      stroke('#B57B87');
      strokeWeight(1.4);
      rect(-9, -6, 18, 17, 3);
      fill('#F7C5D0');
      triangle(-9, -6, 9, -6, 0, -13);
    } else if (kind === 'straw') {
      fill('#F7A9B3');
      stroke('#B57B87');
      strokeWeight(1.3);
      rotate(0.3);
      rect(-3, -12, 6, 24, 2);
    } else if (kind === 'sealer') {
      fill('#F6C3CD');
      stroke('#A56F7A');
      strokeWeight(1.4);
      rect(-11, -10, 22, 20, 4);
      fill('#FFF7F9');
      rect(-6, -4, 12, 9, 2);
    } else if (kind === 'serve') {
      fill('#FCE2CA');
      stroke('#9E6C56');
      strokeWeight(1.4);
      quad(-7, -7, 7, -7, 5, 10, -5, 10);
      fill('#7BC47F');
      noStroke();
      ellipse(9, -8, 10, 10);
    }
    pop();
  },

  // ── Draw Scrollable Tutorial Handbook ───────────────────────────────────────
  draw() {
    if (!this.isOpen) return;

    const m = this.modalRect;
    const vp = this.getViewportRect();
    const vm = getVirtualMouse();

    push();
    noStroke();
    fill(90, 55, 62, 105);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    // Outer handbook frame
    drawingContext.save();
    drawingContext.shadowColor = 'rgba(110, 62, 74, 0.24)';
    drawingContext.shadowBlur = 22;
    drawingContext.shadowOffsetY = 8;
    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2.4);
    rect(m.x, m.y, m.w, m.h, 16);
    drawingContext.restore();

    // Header bar
    noStroke();
    fill('#FAD4DC');
    rect(m.x + 2, m.y + 2, m.w - 4, 72, 14, 14, 0, 0);

    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(25);
    textAlign(LEFT, TOP);
    text(t('tut_title'), m.x + 28, m.y + 14);

    fill('#8F5B66');
    textStyle(NORMAL);
    textSize(13);
    text(t('tut_subtitle'), m.x + 28, m.y + 46);

    // Top-right Close X button
    const closeXBtn = { x: m.x + m.w - 46, y: m.y + 18, w: 30, h: 30 };
    const xHov = isPointInRect(vm.x, vm.y, closeXBtn.x, closeXBtn.y, closeXBtn.w, closeXBtn.h);
    if (xHov) cursor(HAND);
    fill(xHov ? '#FFF5F7' : '#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(1.4);
    ellipse(closeXBtn.x + 15, closeXBtn.y + 15, 30, 30);
    noStroke();
    fill(THEME.textBrown);
    textStyle(BOLD);
    textSize(16);
    textAlign(CENTER, CENTER);
    text('✕', closeXBtn.x + 15, closeXBtn.y + 15);

    // Inner sheet background
    fill('#FFF8FA');
    stroke('#E3B7C0');
    strokeWeight(1.5);
    rect(vp.x, vp.y, vp.w, vp.h, 12);

    // Clipped scrollable content
    drawingContext.save();
    drawingContext.beginPath();
    drawingContext.rect(vp.x + 2, vp.y + 2, vp.w - 4, vp.h - 4);
    drawingContext.clip();

    const contentX = vp.x + 22;
    const contentW = vp.w - 44;
    let y = vp.y + 18 - this.scrollY;
    const startY = y;

    const drawSectionHeader = (titleText) => {
      fill('#FADCE3');
      noStroke();
      rect(contentX, y, contentW, 34, 8);
      fill(THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(17);
      textAlign(LEFT, CENTER);
      text(titleText, contentX + 14, y + 17);
      y += 44;
    };

    const drawBullet = (str, colorHex = '#6E464E') => {
      const lines = this.wrapLines(str, contentW - 28, 13.5);
      noStroke();
      fill('#D48690');
      ellipse(contentX + 10, y + 8, 6, 6);
      fill(colorHex);
      textFont('Quicksand');
      textStyle(NORMAL);
      textSize(13.5);
      textAlign(LEFT, TOP);
      for (const ln of lines) {
        text(ln, contentX + 22, y);
        y += 19;
      }
      y += 4;
    };

    // ── A. Welcome to BobaLand ──
    drawSectionHeader(t('tut_sec_a_title'));
    drawBullet(t('tut_a_1'));
    drawBullet(t('tut_a_2'));
    drawBullet(t('tut_a_3'));
    y += 10;

    // ── B. How to Play ──
    drawSectionHeader(t('tut_sec_b_title'));
    // 4-step visual workflow diagram
    const steps = [t('tut_b_step1'), t('tut_b_step2'), t('tut_b_step3'), t('tut_b_step4')];
    const stepW = (contentW - 48) / 4;
    for (let i = 0; i < 4; i++) {
      const sx = contentX + i * (stepW + 16);
      fill('#FDECEF');
      stroke('#DFA9B4');
      strokeWeight(1.4);
      rect(sx, y, stepW, 38, 10);
      noStroke();
      fill(THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(13);
      textAlign(CENTER, CENTER);
      text(steps[i], sx + stepW / 2, y + 19);
      if (i < 3) {
        fill('#C77E8C');
        textSize(16);
        text('→', sx + stepW + 8, y + 19);
      }
    }
    y += 50;
    drawBullet(t('tut_b_1'));
    drawBullet(t('tut_b_2'));
    drawBullet(t('tut_b_3'));
    drawBullet(t('tut_b_4'));
    drawBullet(t('tut_b_5'));
    y += 10;

    // ── C. Equipment Guide ──
    drawSectionHeader(t('tut_sec_c_title'));
    const eqItems = [
      { kind: 'cups', name: t('tut_c_cups_name'), desc: t('tut_c_cups_desc') },
      { kind: 'clear', name: t('tut_c_clear_name'), desc: t('tut_c_clear_desc') },
      { kind: 'tea', name: t('tut_c_tea_name'), desc: t('tut_c_tea_desc') },
      { kind: 'ice', name: t('tut_c_ice_name'), desc: t('tut_c_ice_desc') },
      { kind: 'sugar', name: t('tut_c_sugar_name'), desc: t('tut_c_sugar_desc') },
      { kind: 'fruit', name: t('tut_c_fruit_name'), desc: t('tut_c_fruit_desc') },
      { kind: 'toppings', name: t('tut_c_top_name'), desc: t('tut_c_top_desc') },
      { kind: 'milk', name: t('tut_c_milk_name'), desc: t('tut_c_milk_desc') },
      { kind: 'straw', name: t('tut_c_straw_name'), desc: t('tut_c_straw_desc') },
      { kind: 'sealer', name: t('tut_c_sealer_name'), desc: t('tut_c_sealer_desc') },
      { kind: 'serve', name: t('tut_c_serve_name'), desc: t('tut_c_serve_desc') }
    ];

    const colW = (contentW - 14) / 2;
    for (let i = 0; i < eqItems.length; i += 2) {
      const pair = [eqItems[i], eqItems[i + 1]].filter(Boolean);
      const rowLines = pair.map((it) => this.wrapLines(it.desc, colW - 64, 12.5));
      const maxL = Math.max(...rowLines.map((l) => l.length), 1);
      const cardH = Math.max(60, 32 + maxL * 16 + 8);

      for (let c = 0; c < pair.length; c++) {
        const it = pair[c];
        const cx = contentX + c * (colW + 14);
        fill('#FFF2F5');
        stroke('#E6BDC6');
        strokeWeight(1.2);
        rect(cx, y, colW, cardH, 10);

        fill('#FDE2E8');
        noStroke();
        ellipse(cx + 28, y + cardH / 2, 38, 38);
        this.drawMiniIcon(it.kind, cx + 28, y + cardH / 2);

        noStroke();
        fill(THEME.textBrown);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(13.5);
        textAlign(LEFT, TOP);
        text(it.name, cx + 56, y + 10);

        fill('#7A525A');
        textStyle(NORMAL);
        textSize(12.5);
        let ly = y + 30;
        for (const ln of rowLines[c]) {
          text(ln, cx + 56, ly);
          ly += 16;
        }
      }
      y += cardH + 10;
    }
    y += 8;

    // ── D. Coins, Gems and Upgrades ──
    drawSectionHeader(t('tut_sec_d_title'));
    const curW = (contentW - 14) / 2;
    const coinLines = [
      ...this.wrapLines(t('tut_d_coins_1'), curW - 58, 12.5),
      ...this.wrapLines(t('tut_d_coins_2'), curW - 58, 12.5)
    ];
    const gemLines = [
      ...this.wrapLines(t('tut_d_gems_1'), curW - 58, 12.5),
      ...this.wrapLines(t('tut_d_gems_2'), curW - 58, 12.5)
    ];
    const curH = Math.max(76, 36 + Math.max(coinLines.length, gemLines.length) * 16 + 8);

    // Coins card
    fill('#FFF5E8');
    stroke('#E3C39A');
    strokeWeight(1.3);
    rect(contentX, y, curW, curH, 10);
    drawCoinIcon(contentX + 26, y + 26, 13);
    noStroke();
    fill(THEME.textBrown);
    textStyle(BOLD);
    textSize(14);
    textAlign(LEFT, TOP);
    text(t('tut_d_coins_title'), contentX + 48, y + 14);
    fill('#7A525A');
    textStyle(NORMAL);
    textSize(12.5);
    let cy1 = y + 36;
    for (const ln of coinLines) {
      text(ln, contentX + 48, cy1);
      cy1 += 16;
    }

    // Gems card
    const gx = contentX + curW + 14;
    fill('#EEF7FF');
    stroke('#A9CBE3');
    strokeWeight(1.3);
    rect(gx, y, curW, curH, 10);
    drawGemIcon(gx + 26, y + 26, 13);
    noStroke();
    fill(THEME.textBrown);
    textStyle(BOLD);
    textSize(14);
    textAlign(LEFT, TOP);
    text(t('tut_d_gems_title'), gx + 48, y + 14);
    fill('#7A525A');
    textStyle(NORMAL);
    textSize(12.5);
    let cy2 = y + 36;
    for (const ln of gemLines) {
      text(ln, gx + 48, cy2);
      cy2 += 16;
    }
    y += curH + 12;

    drawBullet(t('tut_d_upg_1'));
    drawBullet(t('tut_d_upg_2'));
    y += 10;

    // ── E. Game Modes ──
    drawSectionHeader(t('tut_sec_e_title'));
    drawBullet(t('tut_e_1'));
    drawBullet(t('tut_e_2'));
    drawBullet(t('tut_e_3'));
    drawBullet(t('tut_e_4'));
    drawBullet(t('tut_e_5'));
    y += 10;

    // ── F. Operate Together Guide ──
    drawSectionHeader(t('tut_sec_f_title'));
    // Yellow vs Blue split diagram
    const halfW = (contentW - 20) / 2;
    const diagH = 82;
    fill('#FFF8DC');
    stroke('#E8B94B');
    strokeWeight(2);
    rect(contentX, y, halfW, diagH, 10);
    noStroke();
    fill('#7B5808');
    textStyle(BOLD);
    textSize(13.5);
    textAlign(CENTER, TOP);
    text(t('tut_f_yellow'), contentX + halfW / 2, y + 10);
    textStyle(NORMAL);
    textSize(12);
    text(t('tut_f_yellow_list'), contentX + 12, y + 34, halfW - 24);

    // Center divider line
    stroke('#C86D82');
    strokeWeight(2);
    line(contentX + halfW + 10, y + 6, contentX + halfW + 10, y + diagH - 6);

    const bx = contentX + halfW + 20;
    fill('#EAF6FF');
    stroke('#68AEE0');
    strokeWeight(2);
    rect(bx, y, halfW, diagH, 10);
    noStroke();
    fill('#184F78');
    textStyle(BOLD);
    textSize(13.5);
    textAlign(CENTER, TOP);
    text(t('tut_f_blue'), bx + halfW / 2, y + 10);
    textStyle(NORMAL);
    textSize(12);
    text(t('tut_f_blue_list'), bx + 12, y + 34, halfW - 24);
    y += diagH + 14;

    drawBullet(t('tut_f_1'));
    drawBullet(t('tut_f_2'));
    drawBullet(t('tut_f_3'));
    drawBullet(t('tut_f_4'));
    drawBullet(t('tut_f_5'));
    y += 10;

    // ── G. Tips and Rules ──
    drawSectionHeader(t('tut_sec_g_title'));
    drawBullet(t('tut_g_1'));
    drawBullet(t('tut_g_2'));
    drawBullet(t('tut_g_3'));
    drawBullet(t('tut_g_4'));
    drawBullet(t('tut_g_5'));
    y += 14;

    const totalH = y - startY;
    this.maxScroll = Math.max(0, totalH - vp.h + 12);
    this.scrollY = constrain(this.scrollY, 0, this.maxScroll);

    drawingContext.restore();

    // Scrollbar track & pink draggable knob
    const sb = this.getScrollbarRect();
    noStroke();
    fill('#F4D6DC');
    rect(sb.x + 3, sb.y, 6, sb.h, 3);

    const knob = this.getKnobRect();
    const knobHov = isPointInRect(vm.x, vm.y, knob.x, knob.y, knob.w, knob.h);
    if (knobHov || this.draggingKnob) cursor(HAND);
    fill(this.draggingKnob ? '#BE7686' : knobHov ? '#D48A9A' : '#DF9AA9');
    stroke('#FFF8FA');
    strokeWeight(1.5);
    rect(knob.x, knob.y, knob.w, knob.h, 9);

    // Bottom Close button
    const closeBtn = { x: m.x + m.w / 2 - 75, y: m.y + m.h - 54, w: 150, h: 38 };
    drawPinkButton(closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h, t('tut_close'), {
      textSizeVal: 15,
      radius: 19
    });

    pop();
  },

  handleMousePressed(vx, vy) {
    if (!this.isOpen) return false;
    const m = this.modalRect;

    // Top-right X or bottom Close or outside modal
    const closeXBtn = { x: m.x + m.w - 46, y: m.y + 18, w: 30, h: 30 };
    const closeBtn = { x: m.x + m.w / 2 - 75, y: m.y + m.h - 54, w: 150, h: 38 };
    if (
      isPointInRect(vx, vy, closeXBtn.x, closeXBtn.y, closeXBtn.w, closeXBtn.h) ||
      isPointInRect(vx, vy, closeBtn.x, closeBtn.y, closeBtn.w, closeBtn.h) ||
      !isPointInRect(vx, vy, m.x, m.y, m.w, m.h)
    ) {
      if (typeof MusicPlayer !== 'undefined') MusicPlayer.playClick();
      this.close();
      return true;
    }

    // Scrollbar knob drag
    const knob = this.getKnobRect();
    if (isPointInRect(vx, vy, knob.x - 4, knob.y - 4, knob.w + 8, knob.h + 8)) {
      this.draggingKnob = true;
      this.dragOffsetY = vy - knob.y;
      return true;
    }

    // Scrollbar track click
    const sb = this.getScrollbarRect();
    if (isPointInRect(vx, vy, sb.x - 6, sb.y, sb.w + 12, sb.h) && this.maxScroll > 0) {
      const ratio = constrain((vy - sb.y - knob.h / 2) / Math.max(1, sb.h - knob.h), 0, 1);
      this.scrollY = ratio * this.maxScroll;
      this.draggingKnob = true;
      this.dragOffsetY = knob.h / 2;
      return true;
    }

    return true;
  },

  handleMouseDragged(vx, vy) {
    if (!this.isOpen || !this.draggingKnob || this.maxScroll <= 0) return false;
    const sb = this.getScrollbarRect();
    const knob = this.getKnobRect();
    const usable = Math.max(1, sb.h - knob.h);
    const ratio = constrain((vy - this.dragOffsetY - sb.y) / usable, 0, 1);
    this.scrollY = ratio * this.maxScroll;
    return true;
  },

  handleMouseReleased() {
    if (this.draggingKnob) {
      this.draggingKnob = false;
      return true;
    }
    return false;
  },

  handleWheel(deltaY, vx, vy) {
    if (!this.isOpen) return false;
    const m = this.modalRect;
    if (isPointInRect(vx, vy, m.x, m.y, m.w, m.h)) {
      this.scrollY = constrain(this.scrollY + deltaY * 0.65, 0, this.maxScroll);
      return true;
    }
    return false;
  }
};
