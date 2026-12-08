// End-of-Day Results Screen

const DaySummaryScreen = {
  btnReturn: { x: 480, y: 505, w: 320, h: 56 },

  draw() {
    ShopArt.drawEmptyShopEnvironment();

    push();
    noStroke();
    fill(110, 71, 76, 65);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 540;
    const mh = 448;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2.5);
    rect(mx, my, mw, mh, 10);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(30);
    textAlign(CENTER, TOP);
    const w = GameState.workday;
    const titleText = w.dayCompleted
      ? `${t('hud_day', { day: GameState.player.day })} — ${t('sum_title_done')}`
      : `${t('hud_day', { day: GameState.player.day })} — ${t('sum_title_empty')}`;
    text(titleText, GameState.BASE_W / 2, my + 30);

    // Summary rows
    const rows = [
      [t('sum_orders'), String(w.ordersCompleted)],
      [t('sum_perfect'), String(w.ordersCorrect)],
      [t('sum_coins'), `+${w.dailyCoins}`],
      [t('sum_gems'), `+${w.dailyGems}`]
    ];

    for (let i = 0; i < rows.length; i++) {
      const ry = my + 104 + i * 54;
      fill('#FFF7F9');
      stroke('#E7C2C8');
      strokeWeight(1.2);
      rect(mx + 46, ry, mw - 92, 44, 6);

      noStroke();
      fill(THEME.textMauve);
      textSize(19);
      textAlign(LEFT, CENTER);
      text(rows[i][0], mx + 64, ry + 22);

      fill(THEME.textBrown);
      textAlign(RIGHT, CENTER);
      text(rows[i][1], mx + mw - 64, ry + 22);
    }

    drawPinkButton(this.btnReturn.x, this.btnReturn.y, this.btnReturn.w, this.btnReturn.h, t('sum_return'), {
      fillColor: '#FDECEF',
      hoverColor: '#FFF7F9',
      borderColor: THEME.borderBrown,
      borderWeight: 1.8,
      textColor: THEME.textBrown,
      textSizeVal: 22,
      radius: 6
    });
    pop();
  },

  handleMousePressed(vx, vy) {
    if (isPointInRect(vx, vy, this.btnReturn.x, this.btnReturn.y, this.btnReturn.w, this.btnReturn.h)) {
      MusicPlayer.playClick();
      if (GameState.workday.dayCompleted) {
        GameState.player.day += 1;
      }
      while (GameState.preOrders.length < 4) {
        const po = generatePreOrder();
        if (!po) break;
        GameState.preOrders.push(po);
      }
      savePlayerSession();
      GameState.screen = SCREENS.DASHBOARD;
      showToast(
        GameState.workday.dayCompleted
          ? t('sum_toast_next', { day: GameState.player.day })
          : t('sum_toast_zero', { day: GameState.player.day })
      );
    }
  }
};
