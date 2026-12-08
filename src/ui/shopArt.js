// Custom p5.js vector illustrations for the BobaLand Working Day shop environment

const ShopArt = {
  // Draw cozy pastel café wall, window, and wooden-pink counter
  drawCafeBackdrop() {
    push();
    // Soft pastel wall
    noStroke();
    fill(THEME.panelFill);
    rect(0, 56, GameState.BASE_W, 174);

    // Subtle vertical wallpaper stripes
    fill(THEME.bgLightPink);
    for (let x = 0; x < GameState.BASE_W; x += 64) {
      rect(x, 56, 28, 174);
    }

    // Cute hanging café banner / fairy lights along top
    stroke('#E4A4AE');
    strokeWeight(2);
    noFill();
    beginShape();
    vertex(0, 62);
    for (let x = 0; x < GameState.BASE_W; x += 160) {
      bezierVertex(x + 40, 82, x + 120, 82, x + 160, 62);
    }
    endShape();

    // Little glowing bulbs on fairy lights
    noStroke();
    for (let x = 80; x < GameState.BASE_W; x += 160) {
      fill('#FFF4C2');
      ellipse(x, 78, 12, 14);
    }

    const decos = GameState.equippedDecorations || [];

    // Equipped Decoration: Christmas Garland & Lights along ceiling
    if (decos.includes('christmas_garland')) {
      noFill();
      stroke('#3E7351');
      strokeWeight(6);
      beginShape();
      vertex(0, 64);
      for (let x = 0; x < GameState.BASE_W; x += 160) {
        bezierVertex(x + 40, 88, x + 120, 88, x + 160, 64);
      }
      endShape();
      noStroke();
      for (let x = 40; x < GameState.BASE_W; x += 80) {
        fill(x % 160 === 40 ? '#FFE88A' : '#D95F6E');
        ellipse(x, 78, 12, 12);
      }
    }

    // Equipped Decoration: Party Balloons on left wall
    if (decos.includes('balloons')) {
      stroke('#B67D8A');
      strokeWeight(1.4);
      line(142, 130, 152, 212);
      line(164, 116, 156, 212);
      line(184, 134, 160, 212);
      fill('#F7A9B3');
      ellipse(142, 118, 22, 26);
      fill('#B5E2FA');
      ellipse(164, 102, 24, 28);
      fill('#FBE067');
      ellipse(184, 122, 22, 26);
    }

    // Equipped Decoration: Stuffed Bunny on left shelf
    if (decos.includes('stuffed_animal')) {
      fill('#FFF5F7');
      stroke('#B67D8A');
      strokeWeight(1.6);
      ellipse(208, 164, 10, 24);
      ellipse(222, 164, 10, 24);
      ellipse(215, 184, 34, 28);
      ellipse(215, 204, 30, 20);
      noStroke();
      fill('#734B4F');
      ellipse(209, 182, 3.5, 4.5);
      ellipse(221, 182, 3.5, 4.5);
    }

    // Equipped Decoration: Boba Cat Statue on right shelf
    if (decos.includes('mini_statue')) {
      fill('#EAE0DC');
      stroke('#9C8B8E');
      strokeWeight(1.6);
      rect(918, 202, 36, 12, 3);
      triangle(922, 174, 930, 158, 934, 174);
      triangle(950, 174, 942, 158, 938, 174);
      ellipse(936, 184, 28, 24);
      ellipse(936, 198, 24, 18);
    }

    // Equipped Decoration: Monstera Plant Pot on right shelf (only when equipped)
    if (decos.includes('monstera_pot')) {
      fill('#E8B49A');
      stroke('#A8745C');
      strokeWeight(1.6);
      quad(970, 182, 1016, 182, 1008, 216, 978, 216);
      noStroke();
      fill('#6CA678');
      ellipse(978, 164, 26, 36);
      ellipse(1008, 166, 26, 34);
      ellipse(993, 150, 24, 40);
    }

    // Equipped Decoration: Christmas Tree on far left
    if (decos.includes('christmas_tree')) {
      fill('#4A7C59');
      stroke('#2E5A44');
      strokeWeight(1.6);
      triangle(26, 122, -2, 168, 54, 168);
      triangle(26, 148, -6, 198, 58, 198);
      fill('#9E6B56');
      rect(18, 198, 16, 18, 2);
      noStroke();
      fill('#FBE067');
      ellipse(26, 118, 12, 12);
      fill('#E8687A');
      ellipse(16, 178, 7, 7);
      ellipse(36, 186, 7, 7);
    }

    // Cute menu chalkboard on right wall
    fill('#FDECEF');
    stroke('#C998A2');
    strokeWeight(2);
    rect(1070, 88, 160, 98, 8);
    noStroke();
    fill('#B67D8A');
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(14);
    textAlign(CENTER, TOP);
    text(t('shop_art_special_title'), 1150, 100);
    fill('#D18E9B');
    textStyle(NORMAL);
    textSize(12);
    text(t('shop_art_special_sub'), 1150, 126);

    // Counter top surface & front counter body
    noStroke();
    fill(THEME.bgPink);
    rect(0, 218, GameState.BASE_W, 204);

    // Counter rim (where customers stand)
    fill(THEME.scrollThumb);
    stroke(THEME.borderMauve);
    strokeWeight(2);
    rect(-2, 212, GameState.BASE_W + 4, 18, 2);

    // Lower counter work surface
    noStroke();
    fill(THEME.sidebarBg);
    rect(0, 422, GameState.BASE_W, 298);
    stroke(THEME.borderMauve);
    strokeWeight(2.5);
    line(0, 422, GameState.BASE_W, 422);
    pop();
  },

  // Draw cute illustrated customer character behind the counter
  drawCustomer(cx, cy, styleIndex = 0, mood = 'waiting') {
    const palettes = [
      { hair: '#6E474C', shirt: '#FAD2DC', skin: '#FFE9DE', accessory: '#F28B9C' },
      { hair: '#9B6B56', shirt: '#D7E8DC', skin: '#FFE4D4', accessory: '#E8A87C' },
      { hair: '#4E3B42', shirt: '#E5D8F2', skin: '#FCE5D8', accessory: '#F7A9B3' }
    ];
    const p = palettes[styleIndex % palettes.length];

    push();
    translate(cx, cy);

    // Back hair for long-hair styles
    noStroke();
    fill(p.hair);
    if (styleIndex % 3 === 0) {
      ellipse(0, -34, 84, 88);
    } else if (styleIndex % 3 === 2) {
      // Twin buns
      ellipse(-34, -66, 28, 28);
      ellipse(34, -66, 28, 28);
    }

    // Shoulders / cozy sweater
    fill(p.shirt);
    stroke('#8C6B6E');
    strokeWeight(2);
    beginShape();
    vertex(-48, 38);
    bezierVertex(-46, 0, -24, -6, 0, -6);
    bezierVertex(24, -6, 46, 0, 48, 38);
    endShape(CLOSE);

    // Collar detail
    noFill();
    stroke('#FFF7F9');
    strokeWeight(2.5);
    arc(0, -4, 30, 16, 0, PI);

    // Head
    fill(p.skin);
    stroke('#8C6B6E');
    strokeWeight(2);
    ellipse(0, -38, 68, 64);

    // Front bangs / hair
    noStroke();
    fill(p.hair);
    arc(0, -44, 70, 56, PI, TWO_PI);
    ellipse(-24, -48, 22, 20);
    ellipse(24, -48, 22, 20);

    // Cute hair clip / ribbon
    fill(p.accessory);
    ellipse(24, -60, 14, 9);

    // Blush cheeks
    fill(247, 153, 166, 130);
    ellipse(-18, -30, 13, 8);
    ellipse(18, -30, 13, 8);

    // Eyes & mouth based on mood
    fill('#5A3A3E');
    if (mood === 'happy') {
      // Happy curved eyes ^ ^
      noFill();
      stroke('#5A3A3E');
      strokeWeight(2.4);
      arc(-13, -37, 11, 9, PI, TWO_PI);
      arc(13, -37, 11, 9, PI, TWO_PI);
      // Big smile
      arc(0, -28, 14, 10, 0, PI);
      // Sparkles
      noStroke();
      fill('#FBE067');
      ellipse(-46, -64, 8, 8);
      ellipse(48, -58, 7, 7);
    } else if (mood === 'impatient') {
      // Slightly impatient: half-lidded eyes + flat mouth
      fill('#5A3A3E');
      ellipse(-13, -37, 6, 5);
      ellipse(13, -37, 6, 5);
      noFill();
      stroke('#5A3A3E');
      strokeWeight(2);
      line(-18, -42, -8, -42);
      line(8, -42, 18, -42);
      line(-5, -25, 5, -25);
    } else if (mood === 'annoyed') {
      // Visibly annoyed: angled brows + small frown
      fill('#5A3A3E');
      ellipse(-13, -37, 6, 6);
      ellipse(13, -37, 6, 6);
      noFill();
      stroke('#5A3A3E');
      strokeWeight(2.2);
      line(-19, -44, -8, -41);
      line(19, -44, 8, -41);
      arc(0, -22, 11, 7, PI, TWO_PI);
    } else if (mood === 'angry') {
      // Rosy frustrated blush
      noStroke();
      fill(238, 108, 118, 150);
      ellipse(-18, -30, 15, 9);
      ellipse(18, -30, 15, 9);
      // Angry eyes & furrowed brows
      fill('#5A3A3E');
      ellipse(-13, -37, 6.5, 6.5);
      ellipse(13, -37, 6.5, 6.5);
      noFill();
      stroke('#5A3A3E');
      strokeWeight(2.4);
      line(-20, -46, -7, -41);
      line(20, -46, 7, -41);
      // Frown
      arc(0, -21, 14, 9, PI, TWO_PI);
      // Cute red anger mark on temple
      stroke('#E45B63');
      strokeWeight(2);
      arc(32, -58, 8, 8, HALF_PI, PI);
      arc(40, -58, 8, 8, 0, HALF_PI);
      arc(32, -50, 8, 8, PI, PI + HALF_PI);
      arc(40, -50, 8, 8, PI + HALF_PI, TWO_PI);
    } else if (mood === 'sad') {
      // Slightly worried eyes
      ellipse(-13, -38, 6, 7);
      ellipse(13, -38, 6, 7);
      noFill();
      stroke('#5A3A3E');
      strokeWeight(2);
      arc(0, -22, 12, 8, PI, TWO_PI);
    } else {
      // Cute shiny eyes
      ellipse(-13, -38, 6.5, 7.5);
      ellipse(13, -38, 6.5, 7.5);
      fill('#FFFFFF');
      ellipse(-14, -40, 2.5, 2.5);
      ellipse(12, -40, 2.5, 2.5);
      noFill();
      stroke('#5A3A3E');
      strokeWeight(2);
      arc(0, -28, 10, 7, 0.15, PI - 0.15);
    }
    pop();
  },

  // Draw an illustrated tea dispenser
  drawTeaDispenser(x, y, w, h, teaName, liquidHex, isSelected, isHovered) {
    push();
    // Dispenser body
    fill(isSelected ? '#FFF7F9' : isHovered ? '#FDECEF' : '#FCE0E5');
    stroke(isSelected ? THEME.textBrown : '#C98A95');
    strokeWeight(isSelected ? 2.6 : 1.8);
    rect(x, y, w, h - 18, 10);

    // Lid
    fill('#F7B9C3');
    rect(x - 4, y - 6, w + 8, 16, 6);

    // Glass tea window showing actual tea color
    fill(liquidHex);
    stroke('#D79AA4');
    strokeWeight(1.4);
    rect(x + 18, y + 24, w - 36, 78, 6);

    // Highlight streak on glass
    noStroke();
    fill(255, 255, 255, 95);
    rect(x + 24, y + 30, 8, 66, 4);

    // Spout / tap at bottom
    fill('#EFE3E5');
    stroke('#B5868E');
    strokeWeight(1.5);
    rect(x + w / 2 - 10, y + h - 42, 20, 14, 3);
    rect(x + w / 2 - 4, y + h - 28, 8, 14, 2);

    // Small tag label
    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(13);
    textAlign(CENTER, CENTER);
    const teaLabel = I18N.lang === 'zh' ? tData(teaName) : teaName.replace(' Tea', '');
    text(`${teaLabel} 🍃`, x + w / 2, y + h - 58);
    pop();
  },

  // Draw perspective fruit bin with actual fruit illustrations inside
  drawFruitBin(x, y, w, h, fruitName, isSelected, isHovered) {
    push();
    fill(isSelected ? '#FFF7F9' : isHovered ? '#FDECEF' : '#FCE4E8');
    stroke(isSelected ? THEME.textBrown : '#D18E98');
    strokeWeight(isSelected ? 2.6 : 1.8);
    quad(x + 8, y, x + w, y, x + w - 8, y + h, x, y + h);

    const cx = x + w / 2;
    const cy = y + h / 2 - 6;

    // Illustrated fruit pieces inside the tray
    noStroke();
    if (fruitName === 'Strawberry') {
      const pts = [[-22, -4], [10, -8], [-4, 12], [22, 8]];
      for (const [ox, oy] of pts) {
        fill('#F26B7D');
        ellipse(cx + ox, cy + oy, 18, 20);
        fill('#8CC48E');
        triangle(cx + ox - 6, cy + oy - 9, cx + ox + 6, cy + oy - 9, cx + ox, cy + oy - 4);
      }
    } else if (fruitName === 'Mango') {
      fill('#FBC756');
      rect(cx - 26, cy - 12, 18, 16, 4);
      rect(cx - 2, cy - 14, 20, 16, 4);
      fill('#FAD57A');
      rect(cx - 16, cy + 4, 18, 16, 4);
      rect(cx + 8, cy + 2, 18, 16, 4);
    } else if (fruitName === 'Peach') {
      fill('#F9A89B');
      ellipse(cx - 14, cy - 2, 24, 22);
      ellipse(cx + 12, cy + 4, 24, 22);
      fill('#FDD2C8');
      ellipse(cx - 14, cy - 4, 14, 12);
      ellipse(cx + 12, cy + 2, 14, 12);
    } else if (fruitName === 'Lemon') {
      fill('#FBE067');
      ellipse(cx - 14, cy, 24, 24);
      ellipse(cx + 14, cy + 4, 24, 24);
      fill('#FFF7C8');
      ellipse(cx - 14, cy, 16, 16);
      ellipse(cx + 14, cy + 4, 16, 16);
    }

    // Subtle tray label at bottom
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(12);
    textAlign(CENTER, BOTTOM);
    text(tData(fruitName), cx, y + h - 5);
    pop();
  },

  // Draw perspective topping bin with illustrated toppings inside
  drawToppingBin(x, y, w, h, toppingItem, isSelected, isHovered) {
    push();
    fill(isSelected ? '#FFF7F9' : isHovered ? '#FDECEF' : '#FCE4E8');
    stroke(isSelected ? THEME.textBrown : '#D18E98');
    strokeWeight(isSelected ? 2.6 : 1.8);
    quad(x, y, x + w - 8, y, x + w, y + h, x + 8, y + h);

    const cx = x + w / 2;
    const cy = y + h / 2 - 7;

    noStroke();
    if (toppingItem.id === 'pearls' || toppingItem.id === 'crystal_boba') {
      const pts = [[-22, -6], [-6, -10], [12, -7], [-14, 7], [4, 8], [20, 5]];
      for (const [ox, oy] of pts) {
        fill(toppingItem.color);
        stroke(toppingItem.id === 'crystal_boba' ? '#DFB4BC' : '#4E3135');
        strokeWeight(1);
        ellipse(cx + ox, cy + oy, 12, 12);
      }
    } else if (toppingItem.id === 'cheese_foam') {
      fill('#FFF6DF');
      stroke('#E4CE9C');
      strokeWeight(1.2);
      ellipse(cx - 10, cy, 32, 22);
      ellipse(cx + 10, cy + 2, 30, 20);
      ellipse(cx, cy - 6, 28, 18);
    } else {
      // Cubes (Pudding, Coconut Jelly, Grass Jelly)
      fill(toppingItem.color);
      stroke('#C998A2');
      strokeWeight(1);
      rect(cx - 24, cy - 12, 16, 15, 3);
      rect(cx - 4, cy - 10, 16, 15, 3);
      rect(cx + 12, cy - 4, 15, 14, 3);
      rect(cx - 14, cy + 3, 16, 14, 3);
      rect(cx + 4, cy + 4, 16, 14, 3);
    }

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(11);
    textAlign(CENTER, BOTTOM);
    text(tData(toppingItem.name), cx, y + h - 5);
    pop();
  },

  // Draw the live drink cup on the counter coaster (reflects every selection visually!)
  drawLiveDrinkCup(cx, cy, drink, isDragging = false) {
    push();
    translate(cx, cy);
    if (isDragging) {
      scale(1.06);
    }

    const isLarge = drink.size === 'Large';
    const wTop = isLarge ? 42 : 36;
    const wBot = isLarge ? 30 : 25;
    const hTop = isLarge ? -54 : -44;
    const hBot = isLarge ? 56 : 50;

    // Coaster shadow when resting
    if (!isDragging && (drink.size || drink.teaBase)) {
      noStroke();
      fill(110, 71, 76, 25);
      ellipse(0, hBot + 6, wBot * 2.4, 14);
    }

    // Straw (behind lid if added)
    if (drink.hasStraw) {
      fill('#FFF7F9');
      stroke('#E67C8B');
      strokeWeight(2);
      rect(-5, hTop - 42, 11, 44, 2);
      // Cute pink stripe on straw
      noStroke();
      fill('#F7A9B3');
      rect(-3, hTop - 36, 7, 7);
      rect(-3, hTop - 22, 7, 7);
    }

    const isWarm = drink.temp === 'Warm';
    // Cup outer body
    fill(isWarm ? '#FDE6EA' : 'rgba(255, 248, 250, 0.85)');
    stroke('#D97E8B');
    strokeWeight(2.2);
    beginShape();
    vertex(-wTop, hTop);
    vertex(wTop, hTop);
    vertex(wBot, hBot);
    vertex(-wBot, hBot);
    endShape(CLOSE);

    // Liquid inside cup if teaBase or fruit is chosen
    if (drink.teaBase || (drink.fruit && drink.fruit !== 'None')) {
      const liqCol = WorkdayScreen.getDrinkLiquidColor();
      noStroke();
      fill(liqCol);
      const liqTop = hTop + 18;
      beginShape();
      vertex(-(wTop - 4), liqTop);
      vertex(wTop - 4, liqTop);
      vertex(wBot - 2, hBot - 2);
      vertex(-(wBot - 2), hBot - 2);
      endShape(CLOSE);

      // Cheese foam cap on top if selected
      if (drink.toppings.includes('Cheese Foam')) {
        fill('#FFF6DF');
        rect(-(wTop - 3), liqTop - 4, (wTop - 3) * 2, 14, 6);
      }
    }

    // Ice cubes floating near top of liquid
    if (drink.ice && drink.ice !== 'No Ice') {
      const iceCount = drink.ice === 'Less Ice' ? 2 : drink.ice === 'Normal Ice' ? 3 : 5;
      const icePositions = [[-16, hTop + 26], [6, hTop + 24], [-4, hTop + 36], [-20, hTop + 38], [14, hTop + 34]];
      fill(235, 248, 255, 190);
      stroke('#B5D5E4');
      strokeWeight(1.2);
      for (let i = 0; i < iceCount; i++) {
        const [ix, iy] = icePositions[i];
        rect(ix, iy, 12, 11, 2);
      }
    }

    // Fruit bits inside cup
    if (drink.fruit && drink.fruit !== 'None') {
      const fruitColors = {
        Strawberry: '#F26B7D',
        Mango: '#FBC756',
        Peach: '#F9A89B',
        Lemon: '#FBE067'
      };
      fill(fruitColors[drink.fruit] || '#F26B7D');
      noStroke();
      ellipse(-12, 10, 10, 10);
      ellipse(10, 18, 10, 10);
      ellipse(-2, 26, 9, 9);
    }

    // Toppings visibly at the bottom of the cup
    if (drink.toppings.length > 0) {
      const bottomSpots = [[-18, hBot - 12], [-6, hBot - 10], [7, hBot - 12], [18, hBot - 10], [-11, hBot - 22], [5, hBot - 21]];
      for (let i = 0; i < bottomSpots.length; i++) {
        const tName = drink.toppings[i % drink.toppings.length];
        if (tName === 'Cheese Foam') continue;
        const tObj = TOPPINGS_DATA.find((t) => t.name === tName);
        fill(tObj ? tObj.color : '#6E474C');
        stroke('#8C6B6E');
        strokeWeight(1);
        const [tx, ty] = bottomSpots[i];
        if (tName.includes('Pearls') || tName.includes('Boba')) {
          ellipse(tx, ty, 10, 10);
        } else {
          rect(tx - 5, ty - 5, 10, 9, 2);
        }
      }
    }

    // Re-stroke cup outline cleanly
    noFill();
    stroke('#D97E8B');
    strokeWeight(2.2);
    beginShape();
    vertex(-wTop, hTop);
    vertex(wTop, hTop);
    vertex(wBot, hBot);
    vertex(-wBot, hBot);
    endShape(CLOSE);

    // Cup lid (or sealed pink film if sealed)
    if (drink.sealed) {
      fill('#F7A9B3');
      stroke('#D97E8B');
      strokeWeight(2.2);
      ellipse(0, hTop, wTop * 2.25, 13);
      noStroke();
      fill('#FFF7F9');
      ellipse(-10, hTop, 10, 4);
      ellipse(12, hTop, 8, 4);
    } else {
      fill('#FCE4E8');
      stroke('#D97E8B');
      strokeWeight(2.2);
      ellipse(0, hTop, wTop * 2.25, 13);
    }

    // Cute BobaLand heart sticker + warm steam wisps if Warm
    noStroke();
    fill('#F7A9B3');
    ellipse(0, 6, 12, 10);

    if (isWarm) {
      noFill();
      stroke(255, 255, 255, 190);
      strokeWeight(2.2);
      arc(-14, hTop - 16, 10, 14, PI * 0.6, PI * 1.4);
      arc(14, hTop - 20, 10, 14, PI * 1.6, PI * 0.4);
    }
    pop();
  },

  drawProgressBar(x, y, w, h, ratio, label, isReady = false) {
    push();
    const safeH = Math.max(8, h);
    fill('#FFF7F9');
    stroke(isReady ? '#6D9E6D' : '#C98A95');
    strokeWeight(1.4);
    rect(x, y, w, safeH, safeH / 2);

    const fillW = Math.max(0, Math.min(1, ratio)) * (w - 4);
    if (fillW > 0) {
      noStroke();
      fill(isReady ? '#A5D6A7' : '#F7A9B3');
      rect(x + 2, y + 2, fillW, safeH - 4, (safeH - 4) / 2);
    }

    if (label) {
      noStroke();
      fill(THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(10);
      textAlign(CENTER, CENTER);
      text(label, x + w / 2, y + safeH / 2);
    }
    pop();
  },

  // Shared static illustrated shop environment (no customers) for Dashboard & Day Summary
  drawEmptyShopEnvironment() {
    this.drawCafeBackdrop();

    push();
    // Cup Sealer on back-left
    fill('#FCE4E8');
    stroke('#D48690');
    strokeWeight(2);
    rect(20, 238, 112, 174, 8);
    noStroke();
    fill('#F7B9C3');
    rect(32, 248, 88, 18, 4);

    // Coaster
    fill('#FDECEF');
    stroke('#D98C97');
    strokeWeight(2);
    ellipse(202, 404, 120, 32);

    // Straws jar directly to the right of the cup coaster
    for (let i = 0; i < 4; i++) {
      fill(i % 2 === 0 ? '#FFF7F9' : '#F7A9B3');
      stroke('#D48690');
      strokeWeight(1.4);
      rect(285 + i * 12, 246 + (i % 2) * 6, 8, 50, 2);
    }
    fill('#FCE4E8');
    stroke('#D48690');
    strokeWeight(1.8);
    rect(274, 292, 72, 118, 8);

    // Ice Station (former Fruit Cutter position)
    fill('#FCE4E8');
    stroke('#D48690');
    strokeWeight(1.8);
    rect(368, 266, 158, 142, 8);
    fill('#E6F6FF');
    stroke('#A9CFE0');
    strokeWeight(1.4);
    rect(400, 290, 26, 24, 4);
    rect(434, 296, 26, 24, 4);
    rect(468, 288, 26, 24, 4);

    // Sugar Station (former Topping Cooker position)
    fill('#FCE4E8');
    stroke('#D48690');
    strokeWeight(1.8);
    rect(546, 266, 164, 142, 8);
    fill('#FFF9FA');
    rect(590, 294, 76, 46, 8);
    fill('#F7B9C3');
    rect(586, 286, 84, 14, 5);

    // 4 Tea Dispensers (Black, Green, Oolong, Jasmine)
    const teas = [
      { name: 'Black Tea', color: '#D29263' },
      { name: 'Green Tea', color: '#C6DCA3' },
      { name: 'Oolong Tea', color: '#E2BA78' },
      { name: 'Jasmine Tea', color: '#ECE8B8' }
    ];
    for (let i = 0; i < teas.length; i++) {
      this.drawTeaDispenser(734 + i * 130, 245, 114, 170, teas[i].name, teas[i].color, false, false);
    }

    // Cup stacks (Cold & Warm, moved slightly upwards)
    const drawStaticCups = (rx, ry, rw, rh, isWarm) => {
      fill('#FCE4E8');
      stroke('#D48690');
      strokeWeight(1.6);
      rect(rx, ry, rw, rh, 10);
      const cx = rx + rw / 2;
      fill(isWarm ? '#FAD2DC' : 'rgba(255,255,255,0.8)');
      stroke('#D48690');
      strokeWeight(1.8);
      for (let s = 2; s >= 0; s--) {
        const sy = ry + 34 + s * 10;
        beginShape();
        vertex(cx - 26, sy);
        vertex(cx + 26, sy);
        vertex(cx + 19, sy + 42);
        vertex(cx - 19, sy + 42);
        endShape(CLOSE);
        ellipse(cx, sy, 52, 12);
      }
    };
    drawStaticCups(18, 500, 112, 142, false);
    drawStaticCups(140, 500, 118, 142, true);

    // 2x2 Fruit Bins
    const fruits = ['Strawberry', 'Mango', 'Peach', 'Lemon'];
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      this.drawFruitBin(345 + col * 142, 454 + row * 118, 122, 94, fruits[i], false, false);
    }

    // 2x3 Topping Bins
    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      this.drawToppingBin(642 + col * 135, 454 + row * 118, 118, 94, TOPPINGS_DATA[i], false, false);
    }

    // Milk Dispenser (former Ice position) & Syrup Dispenser (former Sugar position)
    fill('#FCE4E8');
    stroke('#D18E98');
    strokeWeight(1.8);
    quad(1055, 452, 1250, 452, 1260, 558, 1067, 558);
    fill('#FFFDF9');
    stroke('#C998A2');
    strokeWeight(1.4);
    rect(1132, 470, 52, 54, 6);

    fill('#FCE4E8');
    stroke('#D18E98');
    strokeWeight(1.8);
    quad(1075, 582, 1262, 582, 1270, 698, 1087, 698);
    fill('#F7D29C');
    stroke('#C998A2');
    strokeWeight(1.4);
    rect(1144, 602, 44, 54, 8);
    pop();
  }
};
