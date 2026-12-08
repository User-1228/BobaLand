// Online Leaderboard Screen (Cloud Firestore, ranked by total Coins)

const LeaderboardScreen = {
  btnBack: { x: 38, y: 34, w: 68, h: 64 },
  btnRefresh: { x: 1086, y: 42, w: 148, h: 48 },
  headerH: 120,
  entries: [],
  loading: false,
  error: '',

  async open() {
    GameState.screen = SCREENS.LEADERBOARD;
    await this.refresh();
  },

  async refresh() {
    if (this.loading) return;
    this.loading = true;
    this.error = '';

    if (typeof FirebaseService === 'undefined' || !FirebaseService.isAvailable()) {
      this.loading = false;
      this.error = 'Firebase is not connected.';
      return;
    }

    const res = await FirebaseService.fetchLeaderboard(15);
    this.loading = false;
    if (res.ok) {
      this.entries = res.entries;
    } else {
      this.error = res.error || 'Failed to load leaderboard.';
    }
  },

  draw() {
    push();
    background(THEME.bgPink);

    noStroke();
    fill(THEME.activeTab);
    rect(0, this.headerH, GameState.BASE_W, GameState.BASE_H - this.headerH);

    MenuScreen.drawBackArrow(this.btnBack);

    // Title badge
    noStroke();
    fill(THEME.buttonFill);
    rect(174, 31, 300, 72, 2);
    fill(THEME.textMauve);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(36);
    textAlign(CENTER, CENTER);
    text(t('lb_title'), 174 + 150, 31 + 35);

    // Refresh button
    drawPinkButton(
      this.btnRefresh.x,
      this.btnRefresh.y,
      this.btnRefresh.w,
      this.btnRefresh.h,
      this.loading ? t('lb_loading_btn') : t('lb_refresh'),
      {
        fillColor: THEME.buttonFill,
        hoverColor: THEME.buttonHover,
        borderColor: THEME.borderMauve,
        borderWeight: 1.5,
        textColor: THEME.textBrown,
        textSizeVal: 18,
        radius: 10
      }
    );

    // Main board card
    const px = 140;
    const py = 148;
    const pw = 1000;
    const ph = 532;

    fill(THEME.panelFill);
    stroke(THEME.borderMauve);
    strokeWeight(2);
    rect(px, py, pw, ph, 14);

    // Table header
    noStroke();
    fill(THEME.buttonFill);
    rect(px + 20, py + 18, pw - 40, 44, 8);

    fill(THEME.textBrown);
    textSize(18);
    textStyle(BOLD);
    textAlign(LEFT, CENTER);
    text(t('lb_col_rank'), px + 44, py + 40);
    text(t('lb_col_owner'), px + 160, py + 40);
    text(t('lb_col_day'), px + 620, py + 40);
    textAlign(RIGHT, CENTER);
    text(t('lb_col_coins'), px + pw - 52, py + 40);

    if (this.loading && this.entries.length === 0) {
      fill(THEME.textMauve);
      textSize(22);
      textAlign(CENTER, CENTER);
      text(t('lb_loading'), px + pw / 2, py + ph / 2);
    } else if (this.error) {
      fill('#D64564');
      textSize(19);
      textAlign(CENTER, CENTER);
      text(this.error, px + pw / 2, py + ph / 2);
    } else if (this.entries.length === 0) {
      fill(THEME.textMauve);
      textSize(20);
      textAlign(CENTER, CENTER);
      text(t('lb_empty_full'), px + pw / 2, py + ph / 2);
    } else {
      const maxRows = Math.min(this.entries.length, 10);
      const rowH = 42;
      for (let i = 0; i < maxRows; i++) {
        const entry = this.entries[i];
        const ry = py + 74 + i * rowH;
        const isMe = GameState.currentUid && entry.uid === GameState.currentUid;

        noStroke();
        fill(isMe ? THEME.buttonHover : i % 2 === 0 ? '#FFF7F9' : 'rgba(255,255,255,0.45)');
        rect(px + 20, ry, pw - 40, rowH - 4, 8);

        if (isMe) {
          noFill();
          stroke(THEME.textBrown);
          strokeWeight(1.5);
          rect(px + 20, ry, pw - 40, rowH - 4, 8);
        }

        // Rank badge color
        noStroke();
        const rankCol =
          entry.rank === 1
            ? '#D99B26'
            : entry.rank === 2
            ? '#8E99A2'
            : entry.rank === 3
            ? '#B8734B'
            : THEME.textBrown;
        fill(rankCol);
        textSize(18);
        textStyle(BOLD);
        textAlign(LEFT, CENTER);
        text(`#${entry.rank}`, px + 46, ry + (rowH - 4) / 2);

        fill(THEME.textBrown);
        text(`${entry.username}${isMe ? t('you_tag') : ''}`, px + 160, ry + (rowH - 4) / 2);

        fill(THEME.textMauve);
        text(t('lb_day_coins', { day: entry.day }), px + 620, ry + (rowH - 4) / 2);

        drawCoinIcon(px + pw - 118, ry + (rowH - 4) / 2, 11);
        noStroke();
        fill(THEME.textBrown);
        textAlign(RIGHT, CENTER);
        text(`${entry.coins}`, px + pw - 52, ry + (rowH - 4) / 2);
      }
    }

    pop();
  },

  handleMousePressed(vx, vy) {
    if (isPointInRect(vx, vy, this.btnBack.x, this.btnBack.y, this.btnBack.w, this.btnBack.h)) {
      MusicPlayer.playClick();
      GameState.screen = SCREENS.DASHBOARD;
      return;
    }
    if (isPointInRect(vx, vy, this.btnRefresh.x, this.btnRefresh.y, this.btnRefresh.w, this.btnRefresh.h)) {
      MusicPlayer.playClick();
      this.refresh();
    }
  }
};
