// Toppings & Upgrade Screens (matching Menu header + card grid aesthetic)

const ShopModalsScreen = {
  btnBack: { x: 38, y: 34, w: 68, h: 64 },
  headerH: 120,

  drawShell(title) {
    background(THEME.bgPink);

    noStroke();
    fill(THEME.activeTab);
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
    text(t('lb_coins_suffix', { coins: GameState.player.coins }), 1226, 65);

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

      fill(THEME.buttonFill);
      stroke(THEME.borderMauve);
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

  getUpgradeTimes(upg) {
    return Array.isArray(upg.times) && upg.times.length > 0 ? upg.times : [6.5, 5.2, 4.0, 2.9, 1.8];
  },

  drawUpgrade() {
    push();
    const sidebarW = MenuScreen.sidebarW;
    const headerH = MenuScreen.headerH;
    const tabH = MenuScreen.tabH;

    background(THEME.bgPink);

    // Main content area (matching Menu)
    noStroke();
    fill(THEME.activeTab);
    rect(sidebarW, headerH, GameState.BASE_W - sidebarW, GameState.BASE_H - headerH);

    // Header: Back arrow + "Upgrade" badge + Coins pill
    MenuScreen.drawBackArrow(this.btnBack);

    noStroke();
    fill(THEME.buttonFill);
    rect(174, 31, 240, 72, 2);
    fill(THEME.textMauve);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(38);
    textAlign(CENTER, CENTER);
    text(t('upgrade_title'), 174 + 120, 31 + 35);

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

    stroke('#9E7279');
    strokeWeight(1.4);
    line(18, headerH, GameState.BASE_W - 22, headerH);
    line(sidebarW, 98, sidebarW, GameState.BASE_H - 36);

    // Left vertical category tabs
    const vm = getVirtualMouse();
    for (let i = 0; i < 6; i++) {
      const ty = headerH + i * tabH;
      const cat = UPGRADE_CATEGORIES[i] || null;
      const isSelected = cat && cat === GameState.selectedUpgradeCategory;
      const hovered = cat && !GameState.pendingUpgrade && isPointInRect(vm.x, vm.y, 0, ty, sidebarW, tabH);

      if (hovered) cursor(HAND);

      if (isSelected) {
        noStroke();
        fill(THEME.activeTab);
        rect(4, ty + 1, sidebarW + 2, tabH - 2, 10, 0, 0, 10);
      } else if (hovered) {
        noStroke();
        fill(THEME.bgLightPink);
        rect(4, ty + 1, sidebarW - 5, tabH - 2);
      }

      stroke('#9E7279');
      strokeWeight(1.2);
      line(18, ty + tabH, sidebarW, ty + tabH);

      if (cat) {
        noStroke();
        fill(isSelected ? THEME.textBrown : THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        const catLabel = tData(cat);
        textSize(catLabel.includes(' ') ? 15 : 20);
        textAlign(CENTER, CENTER);
        text(I18N.lang === 'en' ? catLabel.replace(' ', '\n') : catLabel, sidebarW / 2, ty + tabH / 2);
      }
    }

    // Right 3x2 grid of upgrade cards
    const list = UPGRADES_BY_CATEGORY[GameState.selectedUpgradeCategory] || [];
    for (let i = 0; i < 6; i++) {
      const r = MenuScreen.getCardRect(i);
      const upg = list[i] || null;
      const hovered = upg && !GameState.pendingUpgrade && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);

      if (hovered) cursor(HAND);

      fill(hovered ? THEME.buttonHover : THEME.buttonFill);
      stroke(THEME.borderMauve);
      strokeWeight(2.5);
      rect(r.x, r.y, r.w, r.h, 2);

      if (upg) {
        const times = this.getUpgradeTimes(upg);
        const maxLv = upg.maxLevel || times.length;
        const level = constrain(GameState.upgrades[upg.id] || 1, 1, maxLv);
        const isMax = level >= maxLv;
        const cost = (upg.baseCost || 40) * level;
        const curTime = times[constrain(level - 1, 0, times.length - 1)];
        const nextTime = !isMax ? times[constrain(level, 0, times.length - 1)] : curTime;
        const diff = (curTime - nextTime).toFixed(1);

        // Level pill
        fill(THEME.pillFill);
        stroke(THEME.borderMauve);
        strokeWeight(1.2);
        rect(r.x + r.w / 2 - 46, r.y + 14, 92, 24, 12);
        noStroke();
        fill(THEME.textBrown);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(13);
        textAlign(CENTER, CENTER);
        text(t('upg_level', { lv: level, max: maxLv }), r.x + r.w / 2, r.y + 26);

        fill(THEME.textBrown);
        textSize(18);
        textAlign(CENTER, TOP);
        text(tData(upg.name), r.x + r.w / 2, r.y + 48);

        fill(THEME.textMauve);
        textStyle(NORMAL);
        textSize(13);
        text(tData(upg.desc), r.x + 18, r.y + 78, r.w - 36);

        fill(THEME.textBrown);
        textStyle(BOLD);
        textSize(13);
        textAlign(CENTER, TOP);
        const benefitText = isMax
          ? `${t('upg_prep_time', { sec: curTime.toFixed(1) })} (${t('upg_max')})`
          : `${t('upg_prep_time', { sec: curTime.toFixed(1) })} → ${t('upg_next_time', { sec: nextTime.toFixed(1) })} (-${diff}s)`;
        text(benefitText, r.x + r.w / 2, r.y + 132);

        const btnLabel = isMax ? t('upg_max') : t('upg_cost', { cost });
        drawPinkButton(r.x + 42, r.y + r.h - 50, r.w - 84, 34, btnLabel, {
          fillColor: isMax ? '#F5DCE0' : THEME.panelFill,
          borderColor: isMax ? '#D7B0B7' : THEME.borderMauve,
          borderWeight: 1.4,
          textColor: isMax ? '#9B757D' : THEME.textBrown,
          textSizeVal: 14,
          radius: 6
        });
      }
    }

    if (GameState.pendingUpgrade) {
      this.drawUpgradeModal(GameState.pendingUpgrade);
    }
    pop();
  },

  drawUpgradeModal(upg) {
    const times = this.getUpgradeTimes(upg);
    const maxLv = upg.maxLevel || times.length;
    const level = constrain(GameState.upgrades[upg.id] || 1, 1, maxLv);
    const cost = (upg.baseCost || 40) * level;
    const curTime = times[constrain(level - 1, 0, times.length - 1)];
    const nextTime = times[constrain(level, 0, times.length - 1)];
    const diff = (curTime - nextTime).toFixed(1);
    const canAfford = GameState.player.coins >= cost;

    push();
    noStroke();
    fill(110, 71, 76, 75);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 460;
    const mh = 270;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill(THEME.panelFill);
    stroke(THEME.borderMauve);
    strokeWeight(2);
    rect(mx, my, mw, mh, 10);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(23);
    textAlign(CENTER, TOP);
    text(t('upg_modal_title', { name: tData(upg.name) }), GameState.BASE_W / 2, my + 24);

    fill(THEME.textMauve);
    textSize(16);
    text(
      t('upg_modal_desc', {
        lv: level,
        nextLv: level + 1,
        cur: curTime.toFixed(1),
        next: nextTime.toFixed(1),
        cost
      }),
      GameState.BASE_W / 2,
      my + 78
    );

    fill(canAfford ? THEME.textBrown : '#C95A72');
    textSize(17);
    text(canAfford ? t('lb_coins_suffix', { coins: cost }) : t('not_enough_coins'), GameState.BASE_W / 2, my + 144);

    drawPinkButton(mx + 46, my + mh - 60, 172, 42, t('confirm_btn'), {
      fillColor: canAfford ? THEME.buttonHover : '#F2D3D8',
      borderColor: canAfford ? THEME.textBrown : THEME.borderMauve,
      borderWeight: 1.6,
      textColor: canAfford ? THEME.textBrown : '#9B757D',
      textSizeVal: 16,
      radius: 6
    });
    drawPinkButton(mx + mw - 218, my + mh - 60, 172, 42, 'Cancel', {
      borderColor: THEME.borderMauve,
      borderWeight: 1.4,
      textColor: THEME.textBrown,
      textSizeVal: 16,
      radius: 6
    });
    pop();
  },

  SHOP_CATEGORIES: ['Themes', 'Decorations'],

  SHOP_ITEMS: {
    Themes: [
      { id: 'original_pink', name: 'Original Pink', price: 0, colorA: '#FBC6CC', colorB: '#FDEFEF' },
      { id: 'strawberry_cream', name: 'Strawberry Cream', price: 10, colorA: '#F8A9B4', colorB: '#FFF2F4' },
      { id: 'matcha_garden', name: 'Matcha Garden', price: 15, colorA: '#C8DFB8', colorB: '#EFF7E9' },
      { id: 'lavender_milk', name: 'Lavender Milk', price: 20, colorA: '#D8C7EA', colorB: '#F4EEFA' },
      { id: 'honey_peach', name: 'Honey Peach', price: 25, colorA: '#FAD2B8', colorB: '#FFF2E8' },
      { id: 'christmas', name: 'Christmas Cozy', price: 35, colorA: '#C84B4B', colorB: '#FAF2E3' }
    ],
    Decorations: [
      { id: 'christmas_tree', name: 'Christmas Tree', price: 18, icon: 'tree' },
      { id: 'christmas_garland', name: 'Christmas Garland', price: 14, icon: 'garland' },
      { id: 'balloons', name: 'Party Balloons', price: 10, icon: 'balloons' },
      { id: 'stuffed_animal', name: 'Stuffed Bunny', price: 12, icon: 'bunny' },
      { id: 'mini_statue', name: 'Boba Cat Statue', price: 16, icon: 'statue' },
      { id: 'monstera_pot', name: 'Monstera Plant Pot', price: 10, icon: 'plant' }
    ]
  },

  drawShopItemArt(cx, cy, category, item) {
    push();
    translate(cx, cy);
    if (category === 'Themes') {
      fill(item.colorA || '#FBC6CC');
      stroke('#C998A2');
      strokeWeight(2);
      rect(-48, -36, 96, 72, 8);
      noStroke();
      fill(item.colorB || '#FDEFEF');
      rect(-38, -26, 76, 32, 4);
      fill('#F2A6B1');
      rect(-38, 12, 76, 14, 3);
    } else {
      if (item.icon === 'tree') {
        fill('#4A7C59');
        stroke('#2E5A44');
        strokeWeight(1.6);
        triangle(0, -40, -28, -4, 28, -4);
        triangle(0, -20, -34, 22, 34, 22);
        fill('#9E6B56');
        rect(-8, 22, 16, 14, 2);
        noStroke();
        fill('#FBE067');
        ellipse(0, -42, 12, 12);
        fill('#E8687A');
        ellipse(-10, 6, 7, 7);
        ellipse(12, 12, 7, 7);
      } else if (item.icon === 'garland') {
        noFill();
        stroke('#3E7351');
        strokeWeight(6);
        arc(0, -26, 92, 44, 0, PI);
        noStroke();
        fill('#FFE88A');
        ellipse(-30, -8, 12, 14);
        ellipse(0, -2, 12, 14);
        ellipse(30, -8, 12, 14);
        fill('#D95F6E');
        ellipse(-15, -4, 9, 9);
        ellipse(15, -4, 9, 9);
      } else if (item.icon === 'balloons') {
        stroke('#B67D8A');
        strokeWeight(1.4);
        line(-18, -2, -8, 34);
        line(0, -10, 0, 34);
        line(18, -2, 8, 34);
        fill('#F7A9B3');
        ellipse(-18, -14, 24, 28);
        fill('#FBE067');
        ellipse(18, -14, 24, 28);
        fill('#B5E2FA');
        ellipse(0, -22, 26, 30);
      } else if (item.icon === 'bunny') {
        fill('#FFF5F7');
        stroke('#B67D8A');
        strokeWeight(1.6);
        ellipse(-10, -28, 12, 28);
        ellipse(10, -28, 12, 28);
        ellipse(0, -2, 42, 36);
        ellipse(0, 22, 36, 26);
        noStroke();
        fill('#F7A9B3');
        ellipse(-10, 2, 8, 5);
        ellipse(10, 2, 8, 5);
        fill('#734B4F');
        ellipse(-7, -4, 4, 5);
        ellipse(7, -4, 4, 5);
      } else if (item.icon === 'statue') {
        fill('#EAE0DC');
        stroke('#9C8B8E');
        strokeWeight(1.6);
        rect(-20, 20, 40, 14, 3);
        triangle(-16, -16, -6, -32, -2, -16);
        triangle(16, -16, 6, -32, 2, -16);
        ellipse(0, -4, 34, 30);
        ellipse(0, 14, 28, 22);
      } else {
        fill('#F4A9B4');
        stroke('#C9828E');
        strokeWeight(1.8);
        quad(-24, 6, 24, 6, 18, 38, -18, 38);
        noStroke();
        fill('#9ECBA8');
        ellipse(-14, -10, 24, 36);
        ellipse(14, -8, 24, 34);
        ellipse(0, -20, 22, 40);
      }
    }
    pop();
  },

  drawShop() {
    push();
    const sidebarW = MenuScreen.sidebarW;
    const headerH = MenuScreen.headerH;
    const tabH = MenuScreen.tabH;

    background(THEME.bgPink);

    // Main content area (matching Menu)
    noStroke();
    fill(THEME.activeTab);
    rect(sidebarW, headerH, GameState.BASE_W - sidebarW, GameState.BASE_H - headerH);

    // Header: Back arrow + "Shop" badge
    MenuScreen.drawBackArrow(this.btnBack);

    noStroke();
    fill(THEME.buttonFill);
    rect(174, 31, 212, 72, 2);
    fill(THEME.textMauve);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(40);
    textAlign(CENTER, CENTER);
    text(t('shop_title'), 174 + 106, 31 + 35);

    // Prominent Gems balance pill on top-right
    fill(THEME.pillFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.4);
    rect(1035, 44, 210, 42, 21);
    drawGemIcon(1062, 65, 14);
    noStroke();
    fill(THEME.textBrown);
    textSize(22);
    textAlign(RIGHT, CENTER);
    text(`${GameState.player.gems} Gems`, 1226, 65);

    // Horizontal & vertical divider lines (matching Menu)
    stroke('#9E7279');
    strokeWeight(1.4);
    line(18, headerH, GameState.BASE_W - 22, headerH);
    line(sidebarW, 98, sidebarW, GameState.BASE_H - 36);

    // Left vertical category tabs
    const vm = getVirtualMouse();
    for (let i = 0; i < 6; i++) {
      const ty = headerH + i * tabH;
      const cat = this.SHOP_CATEGORIES[i] || null;
      const isSelected = cat && cat === GameState.selectedShopCategory;
      const hovered = cat && isPointInRect(vm.x, vm.y, 0, ty, sidebarW, tabH);

      if (hovered) cursor(HAND);

      if (isSelected) {
        noStroke();
        fill(THEME.activeTab);
        rect(4, ty + 1, sidebarW + 2, tabH - 2, 10, 0, 0, 10);
      } else if (hovered) {
        noStroke();
        fill(THEME.bgLightPink);
        rect(4, ty + 1, sidebarW - 5, tabH - 2);
      }

      stroke('#9E7279');
      strokeWeight(1.2);
      line(18, ty + tabH, sidebarW, ty + tabH);

      if (cat) {
        noStroke();
        fill(isSelected ? THEME.textBrown : THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(22);
        textAlign(CENTER, CENTER);
        text(tData(cat), sidebarW / 2, ty + tabH / 2);
      }
    }

    // Right 3x2 grid of Shop item cards (matching Menu card geometry)
    const items = this.SHOP_ITEMS[GameState.selectedShopCategory] || [];
    const cat = GameState.selectedShopCategory;
    for (let i = 0; i < 6; i++) {
      const r = MenuScreen.getCardRect(i);
      const item = items[i] || null;
      const hovered = item && !GameState.pendingShopItem && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);

      if (hovered) cursor(HAND);

      fill(hovered ? THEME.buttonHover : THEME.buttonFill);
      stroke(THEME.borderMauve);
      strokeWeight(2.5);
      rect(r.x, r.y, r.w, r.h, 2);

      if (item) {
        noStroke();
        fill(THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(18);
        textAlign(CENTER, TOP);
        text(tData(item.name), r.x + r.w / 2, r.y + 14);

        this.drawShopItemArt(r.x + r.w / 2, r.y + r.h / 2 - 14, cat, item);

        const owned = isShopItemOwned(cat, item.id);
        const equipped = isShopItemEquipped(cat, item.id);

        if (owned) {
          noStroke();
          fill('#6D9E6D');
          textSize(12);
          textAlign(CENTER, BOTTOM);
          text(t('shop_owned'), r.x + r.w / 2, r.y + r.h - 46);

          drawPinkButton(r.x + r.w / 2 - 58, r.y + r.h - 40, 116, 28, equipped ? `${t('shop_equipped')} ✓` : t('shop_equip'), {
            fillColor: equipped ? '#E8F5E9' : '#FFF5F7',
            borderColor: equipped ? '#6D9E6D' : THEME.textBrown,
            borderWeight: 1.4,
            textColor: equipped ? '#4D7C4D' : THEME.textBrown,
            textSizeVal: 13,
            radius: 14
          });
        } else {
          // Show Gem price pill
          fill('#F9DFE3');
          stroke(THEME.borderMauve);
          strokeWeight(1.2);
          rect(r.x + r.w / 2 - 58, r.y + r.h - 44, 116, 28, 14);
          drawGemIcon(r.x + r.w / 2 - 34, r.y + r.h - 30, 9);
          noStroke();
          fill(THEME.textBrown);
          textSize(14);
          textAlign(CENTER, CENTER);
          text(`${item.price} Gems`, r.x + r.w / 2 + 10, r.y + r.h - 30);
        }
      }
    }

    if (GameState.pendingUpgrade) {
      const mw = 460;
      const mh = 260;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;
      const upg = GameState.pendingUpgrade;
      const level = GameState.upgrades[upg.id] || 1;
      const cost = upg.baseCost * level;

      if (isPointInRect(vx, vy, mx + 46, my + mh - 60, 172, 42)) {
        if (GameState.player.coins >= cost) {
          GameState.player.coins -= cost;
          GameState.upgrades[upg.id] = level + 1;
          savePlayerSession();
          GameState.pendingUpgrade = null;
          showToast(t('upg_done_toast', { name: tData(upg.name), lv: level + 1 }));
        } else {
          showToast(t('not_enough_coins'));
        }
        return;
      }
      if (
        isPointInRect(vx, vy, mx + mw - 218, my + mh - 60, 172, 42) ||
        !isPointInRect(vx, vy, mx, my, mw, mh)
      ) {
        GameState.pendingUpgrade = null;
      }
      return;
    }

    if (GameState.pendingShopItem) {
      this.drawPurchaseModal(GameState.pendingShopItem, GameState.pendingShopCategory || 'Themes');
    }
    pop();
  },

  drawPurchaseModal(item, category) {
    push();
    noStroke();
    fill(110, 71, 76, 75);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 440;
    const mh = 260;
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
    textSize(23);
    textAlign(CENTER, TOP);
    text(t('shop_buy_title', { name: tData(item.name) }), GameState.BASE_W / 2, my + 24);

    this.drawShopItemArt(GameState.BASE_W / 2, my + 114, category || 'Themes', item);

    const canAfford = GameState.player.gems >= (item.price || 0);
    noStroke();
    fill(canAfford ? THEME.textMauve : '#C95A72');
    textSize(16);
    textAlign(CENTER, CENTER);
    text(
      canAfford ? t('shop_buy_desc', { price: item.price }) : t('shop_need_gems', { price: item.price }),
      GameState.BASE_W / 2,
      my + 174
    );

    drawPinkButton(mx + 44, my + mh - 58, 166, 40, t('confirm_btn'), {
      fillColor: canAfford ? '#FDECEF' : '#F2D3D8',
      borderColor: canAfford ? THEME.textBrown : THEME.borderMauve,
      borderWeight: 1.6,
      textColor: canAfford ? THEME.textBrown : '#9B757D',
      textSizeVal: 16,
      radius: 6
    });

    drawPinkButton(mx + mw - 210, my + mh - 58, 166, 40, t('cancel_btn'), {
      borderColor: THEME.borderMauve,
      borderWeight: 1.4,
      textColor: THEME.textBrown,
      textSizeVal: 16,
      radius: 6
    });
    pop();
  },

  handleMousePressed(vx, vy) {
    if (GameState.pendingUpgrade) {
      const mw = 460;
      const mh = 260;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;
      const upg = GameState.pendingUpgrade;
      const level = GameState.upgrades[upg.id] || 1;
      const cost = upg.baseCost * level;

      if (isPointInRect(vx, vy, mx + 46, my + mh - 60, 172, 42)) {
        if (GameState.player.coins >= cost) {
          GameState.player.coins -= cost;
          GameState.upgrades[upg.id] = level + 1;
          savePlayerSession();
          GameState.pendingUpgrade = null;
          showToast(t('upg_done_toast', { name: tData(upg.name), lv: level + 1 }));
        } else {
          showToast(t('not_enough_coins'));
        }
        return;
      }
      if (
        isPointInRect(vx, vy, mx + mw - 218, my + mh - 60, 172, 42) ||
        !isPointInRect(vx, vy, mx, my, mw, mh)
      ) {
        GameState.pendingUpgrade = null;
      }
      return;
    }

    if (GameState.pendingShopItem) {
      const mw = 440;
      const mh = 260;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;

      if (isPointInRect(vx, vy, mx + 44, my + mh - 58, 166, 40)) {
        if (purchaseShopItem(GameState.pendingShopCategory || 'Themes', GameState.pendingShopItem)) {
          GameState.pendingShopItem = null;
          GameState.pendingShopCategory = null;
        }
        return;
      }
      if (
        isPointInRect(vx, vy, mx + mw - 210, my + mh - 58, 166, 40) ||
        !isPointInRect(vx, vy, mx, my, mw, mh)
      ) {
        GameState.pendingShopItem = null;
        GameState.pendingShopCategory = null;
      }
      return;
    }

    if (isPointInRect(vx, vy, this.btnBack.x, this.btnBack.y, this.btnBack.w, this.btnBack.h)) {
      MusicPlayer.playClick();
      GameState.pendingUpgrade = null;
      GameState.pendingShopItem = null;
      GameState.screen = SCREENS.DASHBOARD;
      return;
    }

    if (GameState.screen === SCREENS.SHOP) {
      for (let i = 0; i < this.SHOP_CATEGORIES.length; i++) {
        const ty = MenuScreen.headerH + i * MenuScreen.tabH;
        if (isPointInRect(vx, vy, 0, ty, MenuScreen.sidebarW, MenuScreen.tabH)) {
          MusicPlayer.playClick();
          GameState.selectedShopCategory = this.SHOP_CATEGORIES[i];
          return;
        }
      }
      const items = this.SHOP_ITEMS[GameState.selectedShopCategory] || [];
      const cat = GameState.selectedShopCategory;
      for (let i = 0; i < items.length && i < 6; i++) {
        const r = MenuScreen.getCardRect(i);
        if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
          MusicPlayer.playClick();
          const item = items[i];
          if (isShopItemOwned(cat, item.id)) {
            if (cat === 'Decorations' || !isShopItemEquipped(cat, item.id)) {
              equipShopItem(cat, item);
            }
          } else {
            GameState.pendingShopItem = item;
            GameState.pendingShopCategory = cat;
          }
          return;
        }
      }
    } else if (GameState.screen === SCREENS.UPGRADE) {
      for (let i = 0; i < UPGRADE_CATEGORIES.length; i++) {
        const ty = MenuScreen.headerH + i * MenuScreen.tabH;
        if (isPointInRect(vx, vy, 0, ty, MenuScreen.sidebarW, MenuScreen.tabH)) {
          MusicPlayer.playClick();
          GameState.selectedUpgradeCategory = UPGRADE_CATEGORIES[i];
          return;
        }
      }
      const list = UPGRADES_BY_CATEGORY[GameState.selectedUpgradeCategory] || [];
      for (let i = 0; i < list.length && i < 6; i++) {
        const upg = list[i];
        const r = MenuScreen.getCardRect(i);
        if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
          MusicPlayer.playClick();
          const maxLv = upg.maxLevel || 5;
          const level = GameState.upgrades[upg.id] || 1;
          if (level >= maxLv) {
            showToast(t('upg_already_max', { name: tData(upg.name) }));
            return;
          }
          GameState.pendingUpgrade = upg;
          return;
        }
      }
    }
  }
};
