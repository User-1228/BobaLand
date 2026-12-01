// Working Day Screen — Illustrated Bubble Tea Shop Simulation (Procreate reference 6)

const WorkdayScreen = {
  ORDER_POOL: [
    {
      drinkName: 'Mango Green Tea',
      teaBase: 'Green Tea',
      fruit: 'Mango',
      size: 'Large',
      sugar: '50%',
      ice: 'No Ice',
      toppings: ['Coconut Jelly', 'Pudding'],
      reward: 24,
      characterIdx: 0
    },
    {
      drinkName: 'Classical Pearl Milk Tea',
      teaBase: 'Black Tea',
      fruit: 'None',
      size: 'Regular',
      sugar: '70% Sugar',
      ice: 'Normal Ice',
      toppings: ['Pearls'],
      reward: 20,
      characterIdx: 1
    },
    {
      drinkName: 'Strawberry Jasmine Tea',
      teaBase: 'Green Tea',
      fruit: 'Strawberry',
      size: 'Large',
      sugar: '30%',
      ice: 'Less Ice',
      toppings: ['Crystal Boba'],
      reward: 22,
      characterIdx: 2
    },
    {
      drinkName: 'White Peach Oolong',
      teaBase: 'Oolong Tea',
      fruit: 'Peach',
      size: 'Regular',
      sugar: '50%',
      ice: 'Normal Ice',
      toppings: ['Coconut Jelly'],
      reward: 20,
      characterIdx: 0
    },
    {
      drinkName: 'Iced Lemon Black Tea',
      teaBase: 'Black Tea',
      fruit: 'Lemon',
      size: 'Large',
      sugar: '100%',
      ice: 'Extra Ice',
      toppings: [],
      reward: 18,
      characterIdx: 1
    }
  ],

  TEA_BASES: [
    { name: 'Black Tea', color: '#D29263' },
    { name: 'Green Tea', color: '#C6DCA3' },
    { name: 'Oolong Tea', color: '#E2BA78' }
  ],
  FRUITS: ['Strawberry', 'Mango', 'Peach', 'Lemon'],
  SIZES: ['Regular', 'Large'],
  SUGARS: SUGAR_LEVELS,
  ICES: ICE_LEVELS,

  // Coaster & Drag state
  coaster: { x: 245, y: 342 },
  draggingCup: false,
  dragPos: { x: 245, y: 342 },
  customerDropZone: { x: 265, y: 76, w: 150, h: 145 },

  // Hitboxes in 1280x720 virtual space
  btnEndDay: { x: 132, y: 11, w: 108, h: 34 },
  btnServe: { x: 22, y: 428, w: 118, h: 42 },
  btnReset: { x: 22, y: 478, w: 118, h: 32 },
  btnColdCup: { x: 18, y: 554, w: 112, h: 142 },
  btnWarmCup: { x: 140, y: 554, w: 118, h: 142 },
  btnStraws: { x: 1175, y: 265, w: 90, h: 145 },
  btnIce: { x: 1055, y: 452, w: 205, h: 106 },
  btnSugar: { x: 1075, y: 582, w: 195, h: 116 },

  startDay() {
    const w = GameState.workday;
    w.mode = 'day';
    w.activePreOrderId = null;
    w.timeRemaining = 120; // 2 minutes
    w.dailyCoins = 0;
    w.ordersCompleted = 0;
    w.ordersCorrect = 0;
    w.activePopup = null;
    w.feedback = null;
    w.orderSubmitted = false;
    this.draggingCup = false;
    this.lastDrinkName = null;
    this.lastCharIdx = -1;
    this.spawnNextCustomer();
  },

  startPreOrder(preOrder) {
    const w = GameState.workday;
    w.mode = 'preorder';
    w.activePreOrderId = preOrder.id;
    w.dailyCoins = 0;
    w.ordersCompleted = 0;
    w.ordersCorrect = 0;
    w.activePopup = null;
    w.feedback = null;
    w.orderSubmitted = false;
    this.draggingCup = false;
    this.resetDrink();
    w.currentCustomer = { ...preOrder, toppings: [...preOrder.toppings] };
    w.customerAnim = { phase: 'arriving', offsetX: -260 };
  },

  resetDrink() {
    GameState.workday.drink = {
      temp: null,
      size: null,
      teaBase: null,
      fruit: 'None',
      sugar: null,
      ice: null,
      toppings: [],
      hasStraw: false
    };
    this.draggingCup = false;
  },

  getUnlockedDrinks() {
    const lvl = GameState.player.level || 1;
    const list = [];
    for (const cat of Object.keys(DRINKS_DATA)) {
      for (const d of DRINKS_DATA[cat]) {
        if ((d.unlockLevel || 1) <= lvl) {
          list.push(d);
        }
      }
    }
    return list;
  },

  spawnNextCustomer() {
    const unlocked = this.getUnlockedDrinks();
    let candidates = unlocked;
    if (unlocked.length > 1 && this.lastDrinkName) {
      candidates = unlocked.filter((d) => d.name !== this.lastDrinkName);
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    this.lastDrinkName = chosen.name;

    // Pick a different character look from the previous customer
    const charChoices = [0, 1, 2].filter((c) => c !== this.lastCharIdx);
    const charIdx = charChoices[Math.floor(Math.random() * charChoices.length)];
    this.lastCharIdx = charIdx;

    const sizes = ['Regular', 'Large'];
    const supportsWarm = chosen.temp && chosen.temp.includes('Warm');
    const supportsCold = !chosen.temp || chosen.temp.includes('Cold');
    const temp = supportsWarm && (!supportsCold || Math.random() < 0.4) ? 'Warm' : 'Cold';
    const sugar = SUGAR_LEVELS[Math.floor(Math.random() * SUGAR_LEVELS.length)];
    const ice = temp === 'Warm' ? 'No Ice' : ICE_LEVELS[Math.floor(Math.random() * ICE_LEVELS.length)];

    const toppings = [];
    if (chosen.topping && chosen.topping !== 'None') {
      const targetName = normalizeToppingName(chosen.topping);
      const validTopping = TOPPINGS_DATA.find((t) => t.name === targetName);
      if (validTopping) {
        toppings.push(validTopping.name);
      } else {
        toppings.push('Pearls');
      }
    }

    GameState.workday.currentCustomer = {
      drinkName: temp === 'Warm' ? `Warm ${chosen.name}` : chosen.name,
      teaBase: chosen.teaBase,
      fruit: chosen.fruit || 'None',
      temp,
      size: sizes[Math.floor(Math.random() * sizes.length)],
      sugar,
      ice,
      toppings,
      reward: chosen.price,
      characterIdx: charIdx
    };
    GameState.workday.orderSubmitted = false;
    GameState.workday.customerAnim = { phase: 'arriving', offsetX: -260 };
    this.resetDrink();
  },

  finishDay() {
    GameState.workday.activePopup = null;
    this.draggingCup = false;
    GameState.screen = SCREENS.DAY_SUMMARY;
  },

  getTeaDispenserRect(i) {
    return { x: 355 + i * 142, y: 245, w: 112, h: 170 };
  },

  getFruitBinRect(i) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    return { x: 345 + col * 142, y: 454 + row * 118, w: 122, h: 94 };
  },

  getToppingBinRect(i) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    return { x: 642 + col * 135, y: 454 + row * 118, w: 118, h: 94 };
  },

  getDrinkLiquidColor() {
    const d = GameState.workday.drink;
    if (d.fruit === 'Strawberry') return '#F7B4BE';
    if (d.fruit === 'Mango') return '#FAD992';
    if (d.fruit === 'Peach') return '#FBC7B6';
    if (d.fruit === 'Lemon') return '#F2CA85';
    if (d.teaBase === 'Black Tea') return '#D9A77C';
    if (d.teaBase === 'Green Tea') return '#D9E5B2';
    if (d.teaBase === 'Oolong Tea') return '#EAD4A2';
    return '#FDECEF';
  },

  drawTopHUD() {
    const w = GameState.workday;
    const isPreOrder = w.mode === 'preorder';

    if (!isPreOrder && !w.feedback && w.customerAnim.phase === 'present') {
      const dt = Math.min(deltaTime, 100) / 1000;
      w.timeRemaining = Math.max(0, w.timeRemaining - dt);
      if (w.timeRemaining <= 0) {
        this.finishDay();
        return;
      }
    }

    push();
    noStroke();
    fill(THEME.topBarBg);
    rect(-1, -2, GameState.BASE_W + 2, 58);

    stroke('#F1CCD2');
    strokeWeight(1);
    line(0, 56, GameState.BASE_W, 56);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(24);
    textAlign(LEFT, CENTER);
    text(isPreOrder ? 'Pre-Order' : `Day ${GameState.player.day}`, 20, 28);

    drawPinkButton(
      this.btnEndDay.x + (isPreOrder ? 14 : 0),
      this.btnEndDay.y,
      this.btnEndDay.w,
      this.btnEndDay.h,
      isPreOrder ? 'Back' : 'End Day',
      {
        borderColor: THEME.borderMauve,
        borderWeight: 1.2,
        textColor: THEME.textBrown,
        textSizeVal: 15,
        radius: 17
      }
    );

    if (isPreOrder) {
      fill(THEME.pillFill);
      stroke(THEME.borderMauve);
      strokeWeight(1.5);
      rect(510, 9, 260, 38, 19);

      noStroke();
      fill(THEME.textBrown);
      textSize(19);
      textAlign(CENTER, CENTER);
      const cname = w.currentCustomer ? w.currentCustomer.customer : '';
      text(`Order for ${cname}`, 640, 28);
    } else {
      const mins = Math.floor(w.timeRemaining / 60);
      const secs = Math.floor(w.timeRemaining % 60);
      const timeStr = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

      fill(THEME.pillFill);
      stroke(w.timeRemaining <= 15 ? '#D64564' : THEME.borderMauve);
      strokeWeight(1.5);
      rect(555, 9, 170, 38, 19);

      noStroke();
      fill(w.timeRemaining <= 15 ? '#D64564' : THEME.textBrown);
      textSize(20);
      textAlign(CENTER, CENTER);
      text(`Time ${timeStr}`, 640, 28);
    }

    fill(THEME.pillFill);
    stroke(THEME.borderMauve);
    strokeWeight(1.2);
    rect(860, 9, 180, 38, 19);
    rect(1058, 9, 200, 38, 19);

    noStroke();
    fill(THEME.textBrown);
    textSize(18);
    textAlign(CENTER, CENTER);
    text(`Orders: ${w.ordersCompleted}`, 950, 28);

    drawCoinIcon(1082, 28, 13);
    noStroke();
    fill(THEME.textBrown);
    textAlign(RIGHT, CENTER);
    text(`+${w.dailyCoins} Coins`, 1242, 28);
    pop();
  },

  drawCustomerAndBubble() {
    const w = GameState.workday;
    const cust = w.currentCustomer;
    if (!cust) return;

    // Animate customer arriving / leaving
    if (w.customerAnim.phase === 'arriving') {
      w.customerAnim.offsetX += (0 - w.customerAnim.offsetX) * 0.18;
      if (Math.abs(w.customerAnim.offsetX) < 1.5) {
        w.customerAnim.offsetX = 0;
        w.customerAnim.phase = 'present';
      }
    } else if (w.customerAnim.phase === 'leaving') {
      w.customerAnim.offsetX -= 12;
      if (w.customerAnim.offsetX <= -340) {
        w.currentCustomer = null;
        if (w.mode === 'preorder') {
          GameState.screen = SCREENS.DASHBOARD;
          showToast('Pre-order fulfilled!');
        } else {
          this.spawnNextCustomer();
        }
        return;
      }
    }

    let mood = 'waiting';
    if (w.feedback || w.customerAnim.phase === 'leaving') {
      mood = w.lastMistakes === 0 ? 'happy' : 'sad';
    }

    // Highlight drop zone when dragging the completed cup toward the customer
    if (this.draggingCup && w.customerAnim.phase === 'present') {
      push();
      const overZone = isPointInRect(
        this.dragPos.x,
        this.dragPos.y,
        this.customerDropZone.x,
        this.customerDropZone.y,
        this.customerDropZone.w,
        this.customerDropZone.h
      );
      noFill();
      stroke(overZone ? '#7EA87E' : '#F28B9C');
      strokeWeight(overZone ? 3 : 2);
      ellipse(336, 148, 138, 138);
      pop();
    }

    ShopArt.drawCustomer(336 + w.customerAnim.offsetX, 174, cust.characterIdx || 0, mood);

    // Only show speech bubble while customer is present at the counter
    if (w.customerAnim.phase !== 'present') return;

    // Compact, visual speech bubble
    push();
    const bx = 438;
    const by = 66;
    const bw = 530;
    const bh = 136;

    fill('#FFF8FA');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(bx, by, bw, bh, 14);

    // Bubble pointer
    fill('#FFF8FA');
    noStroke();
    triangle(bx + 2, by + 44, bx - 22, by + 56, bx + 2, by + 68);
    stroke('#BE8A95');
    strokeWeight(2);
    line(bx, by + 44, bx - 22, by + 56);
    line(bx - 22, by + 56, bx, by + 68);

    // Drink title + reward coin badge
    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(21);
    textAlign(LEFT, TOP);
    text(cust.drinkName, bx + 18, by + 12);

    drawCoinIcon(bx + bw - 62, by + 24, 10);
    noStroke();
    fill(THEME.textBrown);
    textSize(14);
    textAlign(LEFT, CENTER);
    text(`${cust.reward}`, bx + bw - 46, by + 24);

    // Compact visual tags (instead of a wall of text)
    const drawTag = (tx, ty, label, bg = '#FDECEF') => {
      textSize(13);
      textStyle(BOLD);
      const tw = textWidth(label) + 18;
      fill(bg);
      stroke('#E6BCC3');
      strokeWeight(1.2);
      rect(tx, ty, tw, 26, 13);
      noStroke();
      fill(THEME.textBrown);
      textAlign(CENTER, CENTER);
      text(label, tx + tw / 2, ty + 13);
      return tx + tw + 8;
    };

    let curX = bx + 18;
    curX = drawTag(curX, by + 48, `Size: ${cust.size}`);
    curX = drawTag(curX, by + 48, `Temp: ${cust.temp || 'Cold'}`);
    curX = drawTag(curX, by + 48, `Tea: ${cust.teaBase.replace(' Tea', '')}`);
    drawTag(curX, by + 48, `Sugar: ${cust.sugar}`);

    const topLabel = cust.toppings.length > 0 ? cust.toppings.join(' + ') : 'None';
    let row2X = bx + 18;
    row2X = drawTag(row2X, by + 86, `Ice: ${cust.ice}`, '#FFF2F4');
    if (cust.fruit && cust.fruit !== 'None') {
      row2X = drawTag(row2X, by + 86, `Fruit: ${cust.fruit}`, '#FFF2F4');
    }
    drawTag(row2X, by + 86, `Toppings: ${topLabel}`, '#FFF2F4');
    pop();
  },

  drawStations() {
    const d = GameState.workday.drink;
    const vm = getVirtualMouse();

    // Back-left decorative shaker/pitcher (from Procreate reference)
    push();
    fill('#FCE4E8');
    stroke('#D48690');
    strokeWeight(2);
    rect(46, 250, 88, 148, 8);
    noStroke();
    fill('#F7B9C3');
    rect(54, 258, 72, 16, 4);
    fill(THEME.textMauve);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(12);
    textAlign(CENTER, CENTER);
    text('Shaker', 90, 326);
    pop();

    // 3 Illustrated Tea Dispensers
    for (let i = 0; i < this.TEA_BASES.length; i++) {
      const r = this.getTeaDispenserRect(i);
      const tea = this.TEA_BASES[i];
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);
      if (hov) cursor(HAND);
      ShopArt.drawTeaDispenser(r.x, r.y, r.w, r.h, tea.name, tea.color, d.teaBase === tea.name, hov);
    }

    // 2 Slanted Powder/Syrup Canisters (Procreate reference)
    push();
    for (let i = 0; i < 2; i++) {
      const cx = 800 + i * 165;
      fill('#FCE4E8');
      stroke('#D48690');
      strokeWeight(1.8);
      rect(cx, 272, 134, 134, 8);
      line(cx, 336, cx + 134, 336);
      noStroke();
      fill('#C98A95');
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(12);
      textAlign(CENTER, CENTER);
      text(i === 0 ? 'Milk\nCreamer' : 'Tea\nLeaves', cx + 67, 304);
    }
    pop();

    // Illustrated Straws Jar
    push();
    const sr = this.btnStraws;
    const strawHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, sr.x, sr.y, sr.w, sr.h);
    if (strawHov) cursor(HAND);
    // Straws sticking out
    for (let i = 0; i < 5; i++) {
      fill(i % 2 === 0 ? '#FFF7F9' : '#F7A9B3');
      stroke('#D48690');
      strokeWeight(1.4);
      rect(sr.x + 14 + i * 13, sr.y - 16 + (i % 2) * 6, 8, 52, 2);
    }
    fill(d.hasStraw ? '#FFF7F9' : strawHov ? '#FDECEF' : '#FCE4E8');
    stroke(d.hasStraw ? THEME.textBrown : '#D48690');
    strokeWeight(d.hasStraw ? 2.4 : 1.8);
    rect(sr.x, sr.y + 30, sr.w, sr.h - 30, 8);
    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(14);
    textAlign(CENTER, CENTER);
    text(d.hasStraw ? 'Straws ✓' : 'Straws', sr.x + sr.w / 2, sr.y + 92);
    pop();

    // Drink Assembly Coaster & Live Cup on Counter
    push();
    fill('#FDECEF');
    stroke('#D98C97');
    strokeWeight(2);
    ellipse(this.coaster.x, this.coaster.y + 62, 136, 36);

    if (d.size || d.teaBase) {
      if (this.draggingCup && !mouseIsPressed) {
        this.draggingCup = false;
      }
      const cupX = this.draggingCup ? this.dragPos.x : this.coaster.x;
      const cupY = this.draggingCup ? this.dragPos.y : this.coaster.y;
      const cupHov = !this.draggingCup && isPointInRect(vm.x, vm.y, this.coaster.x - 55, this.coaster.y - 65, 110, 140);
      if (cupHov) cursor('grab');
      if (this.draggingCup) cursor('grabbing');
      ShopArt.drawLiveDrinkCup(cupX, cupY, d, this.draggingCup);

      if (!this.draggingCup) {
        noStroke();
        fill(THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(11);
        textAlign(CENTER, TOP);
        text('Drag cup to customer!', this.coaster.x, this.coaster.y + 84);
      }
    } else {
      noStroke();
      fill('#B67D8A');
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(13);
      textAlign(CENTER, CENTER);
      text('Pick a cup\nbelow!', this.coaster.x, this.coaster.y + 18);
    }
    pop();

    // Serve & Reset buttons (compact, tidy)
    const canServe = Boolean(d.size && d.teaBase);
    drawPinkButton(this.btnServe.x, this.btnServe.y, this.btnServe.w, this.btnServe.h, 'Serve →', {
      fillColor: canServe ? '#FDECEF' : '#F4CFD5',
      borderColor: canServe ? THEME.textBrown : '#CFA4AB',
      borderWeight: 1.8,
      textColor: canServe ? THEME.textBrown : '#B58D95',
      textSizeVal: 18,
      radius: 21
    });
    drawPinkButton(this.btnReset.x, this.btnReset.y, this.btnReset.w, this.btnReset.h, 'Clear Cup', {
      borderColor: THEME.borderMauve,
      borderWeight: 1.2,
      textSizeVal: 13,
      radius: 16
    });

    // Bottom-left Illustrated Cup Stacks (Cold Plastic & Warm Paper)
    const drawCupStack = (rectObj, label, isWarm, isSelected) => {
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, rectObj.x, rectObj.y, rectObj.w, rectObj.h);
      if (hov) cursor(HAND);

      push();
      fill(isSelected ? '#FFF7F9' : hov ? '#FDECEF' : '#FCE4E8');
      stroke(isSelected ? THEME.textBrown : '#D48690');
      strokeWeight(isSelected ? 2.4 : 1.6);
      rect(rectObj.x, rectObj.y, rectObj.w, rectObj.h, 10);

      const cx = rectObj.x + rectObj.w / 2;
      fill(isWarm ? '#FAD2DC' : 'rgba(255,255,255,0.8)');
      stroke('#D48690');
      strokeWeight(1.8);
      for (let s = 2; s >= 0; s--) {
        const sy = rectObj.y + 34 + s * 10;
        beginShape();
        vertex(cx - 26, sy);
        vertex(cx + 26, sy);
        vertex(cx + 19, sy + 42);
        vertex(cx - 19, sy + 42);
        endShape(CLOSE);
        ellipse(cx, sy, 52, 12);
      }

      noStroke();
      fill(THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(12);
      textAlign(CENTER, TOP);
      text(label, cx, rectObj.y + 104);
      pop();
    };

    drawCupStack(this.btnColdCup, 'Cold Cup\n(Plastic)', false, d.temp === 'Cold');
    drawCupStack(this.btnWarmCup, 'Warm Cup\n(Paper)', true, d.temp === 'Warm');

    // 2x2 Illustrated Fruit Bins
    for (let i = 0; i < 4; i++) {
      const r = this.getFruitBinRect(i);
      const fruitName = this.FRUITS[i];
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);
      if (hov) cursor(HAND);
      ShopArt.drawFruitBin(r.x, r.y, r.w, r.h, fruitName, d.fruit === fruitName, hov);
    }

    // 2x3 Illustrated Topping Bins
    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      const r = this.getToppingBinRect(i);
      const topItem = TOPPINGS_DATA[i];
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);
      if (hov) cursor(HAND);
      ShopArt.drawToppingBin(r.x, r.y, r.w, r.h, topItem, d.toppings.includes(topItem.name), hov);
    }

    // Illustrated Ice Bin
    push();
    const ir = this.btnIce;
    const iceHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, ir.x, ir.y, ir.w, ir.h);
    if (iceHov) cursor(HAND);
    fill(d.ice ? '#FFF7F9' : iceHov ? '#FDECEF' : '#FCE4E8');
    stroke(d.ice ? THEME.textBrown : '#D18E98');
    strokeWeight(d.ice ? 2.4 : 1.8);
    quad(ir.x, ir.y, ir.x + ir.w - 10, ir.y, ir.x + ir.w, ir.y + ir.h, ir.x + 12, ir.y + ir.h);

    // Ice cubes illustration
    fill('#E6F6FF');
    stroke('#A9CFE0');
    strokeWeight(1.4);
    rect(ir.x + 42, ir.y + 18, 26, 24, 4);
    rect(ir.x + 76, ir.y + 24, 26, 24, 4);
    rect(ir.x + 112, ir.y + 16, 26, 24, 4);
    rect(ir.x + 60, ir.y + 42, 26, 22, 4);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(14);
    textAlign(CENTER, BOTTOM);
    text(`Ice: ${d.ice || 'Select'}`, ir.x + ir.w / 2, ir.y + ir.h - 8);
    pop();

    // Illustrated Sugar Station
    push();
    const sgr = this.btnSugar;
    const sugHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, sgr.x, sgr.y, sgr.w, sgr.h);
    if (sugHov) cursor(HAND);
    fill(d.sugar ? '#FFF7F9' : sugHov ? '#FDECEF' : '#FCE4E8');
    stroke(d.sugar ? THEME.textBrown : '#D18E98');
    strokeWeight(d.sugar ? 2.4 : 1.8);
    quad(sgr.x, sgr.y, sgr.x + sgr.w - 8, sgr.y, sgr.x + sgr.w, sgr.y + sgr.h, sgr.x + 12, sgr.y + sgr.h);

    // Sugar jar & scoop illustration
    fill('#FFF9FA');
    stroke('#D48690');
    strokeWeight(1.6);
    rect(sgr.x + 56, sgr.y + 24, 76, 46, 8);
    fill('#F7B9C3');
    rect(sgr.x + 52, sgr.y + 16, 84, 14, 5);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(14);
    textAlign(CENTER, BOTTOM);
    text(`Sugar: ${d.sugar || 'Select'}`, sgr.x + sgr.w / 2, sgr.y + sgr.h - 10);
    pop();
  },

  getPopupConfig() {
    const type = GameState.workday.activePopup;
    if (type === 'cup') {
      return { title: 'Cup Size', options: this.SIZES, x: 18, y: 448, w: 242, h: 98, cols: 2 };
    }
    if (type === 'ice') {
      return { title: 'Ice Level', options: this.ICES, x: 1020, y: 246, w: 240, h: 196, cols: 2 };
    }
    if (type === 'sugar') {
      return { title: 'Sugar Level', options: this.SUGARS, x: 996, y: 310, w: 266, h: 262, cols: 1 };
    }
    return null;
  },

  getPopupButtonRect(cfg, index) {
    const padX = 14;
    const topY = cfg.y + 40;
    const gap = 8;
    const cols = cfg.cols;
    const rows = Math.ceil(cfg.options.length / cols);
    const availH = cfg.h - 52;
    const btnH = Math.min(44, (availH - (rows - 1) * gap) / rows);
    const btnW = (cfg.w - padX * 2 - (cols - 1) * gap) / cols;
    const col = index % cols;
    const row = Math.floor(index / cols);
    return {
      x: cfg.x + padX + col * (btnW + gap),
      y: topY + row * (btnH + gap),
      w: btnW,
      h: btnH
    };
  },

  drawPopup() {
    const cfg = this.getPopupConfig();
    if (!cfg) return;

    push();
    drawingContext.shadowColor = 'rgba(110, 71, 76, 0.18)';
    drawingContext.shadowBlur = 14;
    drawingContext.shadowOffsetY = 4;

    fill('#FFF5F7');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(cfg.x, cfg.y, cfg.w, cfg.h, 10);

    drawingContext.shadowColor = 'transparent';
    drawingContext.shadowBlur = 0;
    drawingContext.shadowOffsetY = 0;

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(16);
    textAlign(CENTER, TOP);
    text(cfg.title, cfg.x + cfg.w / 2, cfg.y + 12);

    const d = GameState.workday.drink;
    for (let i = 0; i < cfg.options.length; i++) {
      const opt = cfg.options[i];
      const br = this.getPopupButtonRect(cfg, i);
      const isSelected =
        (GameState.workday.activePopup === 'cup' && d.size === opt) ||
        (GameState.workday.activePopup === 'ice' && d.ice === opt) ||
        (GameState.workday.activePopup === 'sugar' && d.sugar === opt);

      drawPinkButton(br.x, br.y, br.w, br.h, opt, {
        fillColor: isSelected ? '#F9D3DA' : '#FDECEF',
        borderColor: isSelected ? THEME.textBrown : THEME.borderMauve,
        borderWeight: isSelected ? 1.8 : 1.2,
        textColor: THEME.textBrown,
        textSizeVal: 13,
        radius: 6
      });
    }
    pop();
  },

  drawFeedbackBanner() {
    const fb = GameState.workday.feedback;
    if (!fb) return;

    fb.timer -= Math.min(deltaTime, 100) / 1000;
    if (fb.timer <= 0) {
      GameState.workday.feedback = null;
      GameState.workday.customerAnim.phase = 'leaving';
      return;
    }

    push();
    const mw = 460;
    const mh = 134;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = 228;

    fill('#FFF8FA');
    stroke(fb.mistakes === 0 ? '#7EA87E' : '#E09270');
    strokeWeight(2.5);
    rect(mx, my, mw, mh, 12);

    noStroke();
    fill(fb.mistakes === 0 ? '#4D7C4D' : '#9B5A42');
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(25);
    textAlign(CENTER, CENTER);
    text(fb.title, GameState.BASE_W / 2, my + 44);

    fill(THEME.textBrown);
    textStyle(NORMAL);
    textSize(16);
    text(fb.detail, GameState.BASE_W / 2, my + 90);
    pop();
  },

  submitDrink() {
    const w = GameState.workday;
    if (w.feedback || w.orderSubmitted || w.customerAnim.phase !== 'present') return;
    const cust = w.currentCustomer;
    const d = w.drink;
    if (!cust) return;

    if (!d.size || !d.teaBase) {
      showToast('Pick a cup size and tea base first!');
      return;
    }

    w.orderSubmitted = true;

    const mismatches = [];
    if (d.size !== cust.size) mismatches.push('Size');
    if (d.temp !== (cust.temp || 'Cold')) mismatches.push('Temperature');
    if (d.teaBase !== cust.teaBase) mismatches.push('Tea Base');
    if (d.fruit !== cust.fruit) mismatches.push('Fruit');
    if ((d.sugar || 'None') !== cust.sugar) mismatches.push('Sugar');
    if ((d.ice || 'None') !== cust.ice) mismatches.push('Ice');

    const reqTop = [...cust.toppings].sort();
    const gotTop = [...d.toppings].sort();
    if (reqTop.length !== gotTop.length || reqTop.some((v, idx) => v !== gotTop[idx])) {
      mismatches.push('Toppings');
    }

    // Forgiving partial-reward scoring
    const mistakes = mismatches.length;
    w.lastMistakes = mistakes;
    const multiplier = mistakes === 0 ? 1.0 : mistakes === 1 ? 0.75 : mistakes === 2 ? 0.5 : 0.25;
    const earned = Math.max(1, Math.round(cust.reward * multiplier));

    w.ordersCompleted += 1;
    if (mistakes === 0) {
      w.ordersCorrect += 1;
    }

    w.dailyCoins += earned;
    GameState.player.coins += earned;
    awardOrderXP(25);

    if (w.mode === 'preorder' && w.activePreOrderId !== null) {
      GameState.preOrders = GameState.preOrders.filter((o) => o.id !== w.activePreOrderId);
    }
    savePlayerSession();

    if (mistakes === 0) {
      w.feedback = {
        mistakes: 0,
        title: `Perfect! +${earned} Coins`,
        detail: `${cust.drinkName} made just right!`,
        timer: 1.4
      };
    } else {
      w.feedback = {
        mistakes,
        title: `Good Try! +${earned} Coins (${Math.round(multiplier * 100)}%)`,
        detail: `Check: ${mismatches.join(', ')}`,
        timer: 1.7
      };
    }
  },

  draw() {
    ShopArt.drawCafeBackdrop();
    this.drawCustomerAndBubble();
    this.drawStations();
    this.drawTopHUD();
    this.drawPopup();
    this.drawFeedbackBanner();
  },

  handleMousePressed(vx, vy) {
    const w = GameState.workday;
    if (w.feedback) return;

    const cfg = this.getPopupConfig();
    if (cfg) {
      for (let i = 0; i < cfg.options.length; i++) {
        const br = this.getPopupButtonRect(cfg, i);
        if (isPointInRect(vx, vy, br.x, br.y, br.w, br.h)) {
          if (w.activePopup === 'cup') w.drink.size = cfg.options[i];
          if (w.activePopup === 'ice') w.drink.ice = cfg.options[i];
          if (w.activePopup === 'sugar') w.drink.sugar = cfg.options[i];
          w.activePopup = null;
          return;
        }
      }
      if (isPointInRect(vx, vy, cfg.x, cfg.y, cfg.w, cfg.h)) {
        return;
      }
      w.activePopup = null;
    }

    const endBtnX = this.btnEndDay.x + (w.mode === 'preorder' ? 14 : 0);
    if (isPointInRect(vx, vy, endBtnX, this.btnEndDay.y, this.btnEndDay.w, this.btnEndDay.h)) {
      if (w.mode === 'preorder') {
        w.activePopup = null;
        this.draggingCup = false;
        GameState.screen = SCREENS.DASHBOARD;
      } else {
        this.finishDay();
      }
      return;
    }

    // Start dragging the live cup if it's on the coaster
    if (
      (w.drink.size || w.drink.teaBase) &&
      isPointInRect(vx, vy, this.coaster.x - 55, this.coaster.y - 65, 110, 140)
    ) {
      this.draggingCup = true;
      this.dragPos = { x: vx, y: vy };
      return;
    }

    if (isPointInRect(vx, vy, this.btnServe.x, this.btnServe.y, this.btnServe.w, this.btnServe.h)) {
      this.submitDrink();
      return;
    }
    if (isPointInRect(vx, vy, this.btnReset.x, this.btnReset.y, this.btnReset.w, this.btnReset.h)) {
      this.resetDrink();
      showToast('Cup cleared!');
      return;
    }

    if (isPointInRect(vx, vy, this.btnColdCup.x, this.btnColdCup.y, this.btnColdCup.w, this.btnColdCup.h)) {
      w.drink.temp = 'Cold';
      w.activePopup = 'cup';
      return;
    }
    if (isPointInRect(vx, vy, this.btnWarmCup.x, this.btnWarmCup.y, this.btnWarmCup.w, this.btnWarmCup.h)) {
      w.drink.temp = 'Warm';
      w.activePopup = 'cup';
      return;
    }

    for (let i = 0; i < this.TEA_BASES.length; i++) {
      const r = this.getTeaDispenserRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        w.drink.teaBase = this.TEA_BASES[i].name;
        return;
      }
    }

    for (let i = 0; i < 4; i++) {
      const r = this.getFruitBinRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        const chosen = this.FRUITS[i];
        w.drink.fruit = w.drink.fruit === chosen ? 'None' : chosen;
        return;
      }
    }

    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      const r = this.getToppingBinRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        const name = TOPPINGS_DATA[i].name;
        const idx = w.drink.toppings.indexOf(name);
        if (idx >= 0) {
          w.drink.toppings.splice(idx, 1);
        } else if (w.drink.toppings.length < 2) {
          w.drink.toppings.push(name);
        } else {
          showToast('Maximum 2 toppings per drink!');
        }
        return;
      }
    }

    if (isPointInRect(vx, vy, this.btnStraws.x, this.btnStraws.y, this.btnStraws.w, this.btnStraws.h)) {
      w.drink.hasStraw = !w.drink.hasStraw;
      return;
    }
    if (isPointInRect(vx, vy, this.btnIce.x, this.btnIce.y, this.btnIce.w, this.btnIce.h)) {
      w.activePopup = 'ice';
      return;
    }
    if (isPointInRect(vx, vy, this.btnSugar.x, this.btnSugar.y, this.btnSugar.w, this.btnSugar.h)) {
      w.activePopup = 'sugar';
    }
  },

  handleMouseDragged(vx, vy) {
    if (this.draggingCup) {
      this.dragPos = { x: vx, y: vy };
    }
  },

  handleMouseReleased(vx, vy) {
    if (!this.draggingCup) return;
    this.draggingCup = false;

    if (
      isPointInRect(
        vx,
        vy,
        this.customerDropZone.x,
        this.customerDropZone.y,
        this.customerDropZone.w,
        this.customerDropZone.h
      )
    ) {
      this.submitDrink();
    }
  }
};
