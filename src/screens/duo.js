// Operate Together Screen (Firebase Realtime Database)

const DuoScreen = {
  btnBack: { x: 38, y: 34, w: 68, h: 64 },
  btnCreate: { x: 844, y: 446, w: 310, h: 58 },
  btnJoin: { x: 844, y: 332, w: 310, h: 54 },
  btnStartGame: { x: 460, y: 520, w: 360, h: 64 },
  btnLeaveRoom: { x: 520, y: 602, w: 240, h: 48 },
  headerH: 120,
  codeInput: null,
  statusMsg: '',
  busy: false,

  initInput() {
    if (this.codeInput) return;
    const container = document.getElementById('game-container');
    this.codeInput = document.createElement('input');
    this.codeInput.type = 'text';
    this.codeInput.maxLength = 6;
    this.codeInput.placeholder = 'ROOM CODE';
    this.codeInput.className = 'boba-input';
    this.codeInput.style.display = 'none';
    this.codeInput.style.textTransform = 'uppercase';
    this.codeInput.style.textAlign = 'center';
    this.codeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        this.handleJoinRoom();
      }
    });
    container.appendChild(this.codeInput);
  },

  syncInputPosition() {
    this.initInput();
    const shouldShow = GameState.screen === SCREENS.DUO && !GameState.duo.roomCode;
    if (!shouldShow) {
      this.codeInput.style.display = 'none';
      return;
    }

    const canvasEl = document.querySelector('#game-container canvas');
    if (!canvasEl) return;

    const rect = canvasEl.getBoundingClientRect();
    const containerRect = document.getElementById('game-container').getBoundingClientRect();
    const offsetX = rect.left - containerRect.left;
    const offsetY = rect.top - containerRect.top;
    const s = Viewport.scale;

    this.codeInput.style.display = 'block';
    this.codeInput.style.left = `${offsetX + 844 * s}px`;
    this.codeInput.style.top = `${offsetY + 266 * s}px`;
    this.codeInput.style.width = `${310 * s}px`;
    this.codeInput.style.height = `${48 * s}px`;
    this.codeInput.style.fontSize = `${Math.max(14, 20 * s)}px`;
  },

  open() {
    this.statusMsg = '';
    GameState.screen = SCREENS.DUO;
    this.syncInputPosition();
  },

  async handleCreateRoom() {
    if (this.busy) return;
    this.busy = true;
    this.statusMsg = t('duo_creating');
    const res = await FirebaseService.createRoom();
    this.busy = false;
    this.statusMsg = res.ok ? '' : res.error;
    this.syncInputPosition();
  },

  async handleJoinRoom() {
    if (this.busy) return;
    const code = (this.codeInput?.value || '').trim().toUpperCase();
    if (!code) {
      this.statusMsg = t('duo_enter_code_err');
      return;
    }
    this.busy = true;
    this.statusMsg = t('duo_joining');
    const res = await FirebaseService.joinRoom(code);
    this.busy = false;
    this.statusMsg = res.ok ? '' : res.error;
    this.syncInputPosition();
  },

  async handleInvitePlayer(player) {
    if (this.busy || !player || player.status !== 'available') return;
    this.busy = true;
    this.statusMsg = t('duo_inviting', { name: player.username });
    const res = await FirebaseService.sendInvitation(player.uid, player.username);
    this.busy = false;
    this.statusMsg = res.ok ? '' : res.error;
    this.syncInputPosition();
  },

  getInviteButtonRect(index) {
    const ry = 224 + index * 68;
    return { x: 642, y: ry + 11, w: 122, h: 36 };
  },
  getOnlinePlayerCount() {
    const players = Object.values(GameState.duo.players || {});
    return players.filter((p) => p && p.online !== false).length;
  },

  async handleStartDuo() {
    if (!GameState.duo.isHost || !GameState.duo.roomCode) return;
    if (this.getOnlinePlayerCount() < 2) {
      this.statusMsg = t('duo_need_both_err');
      return;
    }
    const players = GameState.duo.players || {};
    const hostUid = GameState.duo.hostUid;
    const guestUid = Object.keys(players).find((uid) => uid !== hostUid);
    if (!hostUid || !guestUid) {
      this.statusMsg = t('duo_waiting_both_err');
      return;
    }

    // Random 50/50 role assignment stored authoritatively in RTDB
    const hostIsLeft = Math.random() < 0.5;
    const roles = {
      [hostUid]: hostIsLeft ? 'left' : 'right',
      [guestUid]: hostIsLeft ? 'right' : 'left'
    };
    const playerUpgrades = {
      [hostUid]: (players[hostUid] && players[hostUid].upgrades) || { ...GameState.upgrades },
      [guestUid]: (players[guestUid] && players[guestUid].upgrades) || {}
    };

    const initial = WorkdayScreen.createInitialDuoState(roles, playerUpgrades);
    WorkdayScreen.startDuoDay(initial, players);
    await FirebaseService.startDuoGame(initial);
    GameState.screen = SCREENS.WORKDAY;
  },

  draw() {
    this.syncInputPosition();

    push();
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
    textSize(36);
    textAlign(CENTER, CENTER);
    text(t('duo_title'), 174 + 130, 31 + 35);

    if (!GameState.duo.roomCode) {
      // Main Panel: Online Players List + Invite Buttons
      fill(THEME.panelFill);
      stroke(THEME.borderMauve);
      strokeWeight(2);
      rect(96, 152, 696, 526, 16);

      noStroke();
      fill(THEME.textBrown);
      textSize(24);
      textAlign(LEFT, TOP);
      text(t('duo_online_players'), 124, 174);

      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(14);
      textAlign(RIGHT, TOP);
      text(t('duo_invite_hint'), 764, 180);

      const onlineList = GameState.onlinePlayers || [];
      if (onlineList.length === 0) {
        fill(THEME.textMauve);
        textStyle(BOLD);
        textSize(19);
        textAlign(CENTER, CENTER);
        text(t('duo_no_players'), 444, 408);
      } else {
        const maxShow = Math.min(onlineList.length, 6);
        for (let i = 0; i < maxShow; i++) {
          const p = onlineList[i];
          const ry = 224 + i * 68;
          const isAvail = p.status === 'available';

          fill('#FFF7F9');
          stroke(THEME.borderMauve);
          strokeWeight(1.4);
          rect(122, ry, 644, 58, 10);

          noStroke();
          fill('#6FBF73');
          ellipse(148, ry + 29, 12, 12);

          fill(THEME.textBrown);
          textStyle(BOLD);
          textSize(19);
          textAlign(LEFT, CENTER);
          text(p.username, 170, ry + 29);

          fill(isAvail ? '#4E8F52' : '#B87A56');
          textSize(14);
          textAlign(RIGHT, CENTER);
          text(isAvail ? t('duo_available') : t('duo_in_room'), 626, ry + 29);

          const ib = this.getInviteButtonRect(i);
          drawPinkButton(ib.x, ib.y, ib.w, ib.h, isAvail ? t('duo_invite') : t('duo_busy'), {
            fillColor: isAvail ? THEME.buttonHover : '#F3DCE1',
            hoverColor: isAvail ? '#FFFFFF' : '#F3DCE1',
            borderColor: isAvail ? THEME.textBrown : '#C9A4AC',
            borderWeight: isAvail ? 1.5 : 1.2,
            textColor: isAvail ? THEME.textBrown : '#A88990',
            textSizeVal: 15,
            radius: 8
          });
        }
      }

      // Secondary Panel: Manual Room Code Backup
      fill(THEME.panelFill);
      stroke(THEME.borderMauve);
      strokeWeight(2);
      rect(814, 152, 370, 526, 16);

      noStroke();
      fill(THEME.textBrown);
      textStyle(BOLD);
      textSize(22);
      textAlign(CENTER, TOP);
      text(t('duo_backup_title'), 999, 178);

      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(14);
      text(t('duo_enter_code'), 999, 224);

      drawPinkButton(this.btnJoin.x, this.btnJoin.y, this.btnJoin.w, this.btnJoin.h, t('duo_join_room'), {
        fillColor: THEME.buttonFill,
        hoverColor: THEME.buttonHover,
        borderColor: THEME.borderMauve,
        borderWeight: 1.8,
        textColor: THEME.textBrown,
        textSizeVal: 20,
        radius: 10
      });

      stroke('#F1CCD2');
      strokeWeight(1.5);
      line(844, 414, 1154, 414);

      noStroke();
      fill(THEME.textMauve);
      textSize(14);
      text(t('duo_or_host'), 999, 424);

      drawPinkButton(this.btnCreate.x, this.btnCreate.y, this.btnCreate.w, this.btnCreate.h, t('duo_create_room'), {
        fillColor: THEME.buttonHover,
        borderColor: THEME.textBrown,
        borderWeight: 1.8,
        textColor: THEME.textBrown,
        textSizeVal: 20,
        radius: 10
      });

      if (this.statusMsg) {
        noStroke();
        fill('#D64564');
        textStyle(BOLD);
        textSize(15);
        textAlign(CENTER, CENTER);
        text(this.statusMsg, 999, 558);
      }
    } else {
      // Waiting Room
      fill(THEME.panelFill);
      stroke(THEME.borderMauve);
      strokeWeight(2);
      rect(260, 152, 760, 526, 16);

      noStroke();
      fill(THEME.textBrown);
      textStyle(BOLD);
      textSize(24);
      textAlign(CENTER, TOP);
      text(t('duo_waiting_room'), 640, 168);

      fill(THEME.textMauve);
      textSize(14);
      text(t('duo_share_code'), 640, 200);

      fill(THEME.buttonFill);
      stroke(THEME.borderMauve);
      strokeWeight(1.5);
      rect(490, 222, 300, 52, 12);

      noStroke();
      fill(THEME.textBrown);
      textSize(32);
      textAlign(CENTER, CENTER);
      text(GameState.duo.roomCode, 640, 248);

      // Exactly 2 player slots determined exclusively by UID === hostUid
      const hostUid = GameState.duo.hostUid;
      const myUid =
        (typeof FirebaseService !== 'undefined' && FirebaseService.getAuth()?.currentUser?.uid) ||
        GameState.currentUid;
      const entries = Object.entries(GameState.duo.players || {});
      const hostEntry = entries.find(([uid]) => uid === hostUid) || null;
      const guestEntry = entries.find(([uid]) => uid !== hostUid) || null;
      const slots = [hostEntry, guestEntry];

      for (let i = 0; i < 2; i++) {
        const py = 296 + i * 84;
        const entry = slots[i];
        fill('#FFF7F9');
        stroke(THEME.borderMauve);
        strokeWeight(1.4);
        rect(330, py, 620, 68, 10);

        if (entry) {
          const [uid, info] = entry;
          const isOnline = info.online !== false;
          noStroke();
          fill(isOnline ? '#6FBF73' : '#E45B63');
          ellipse(364, py + 34, 14, 14);

          fill(THEME.textBrown);
          textSize(21);
          textAlign(LEFT, CENTER);
          const roleTag = uid === hostUid ? t('duo_host_role') : t('duo_p2_role');
          const meTag = uid === myUid ? t('you_tag') : '';
          text(`${info.name || 'Player'}${meTag} — ${roleTag}`, 392, py + 34);

          fill(isOnline ? '#4E8F52' : '#C94B53');
          textSize(15);
          textAlign(RIGHT, CENTER);
          text(isOnline ? t('duo_online') : t('duo_disconnected'), 924, py + 34);
        } else {
          noStroke();
          fill(THEME.textMauve);
          textSize(18);
          textAlign(CENTER, CENTER);
          text(t('duo_waiting_player'), 640, py + 34);
        }
      }

      const onlineCount = this.getOnlinePlayerCount();
      const amHost = Boolean(hostUid && myUid && hostUid === myUid);
      const canStart = amHost && onlineCount >= 2;

      if (amHost) {
        drawPinkButton(this.btnStartGame.x, this.btnStartGame.y, this.btnStartGame.w, this.btnStartGame.h, t('duo_operate_together'), {
          fillColor: canStart ? THEME.buttonHover : '#F3DCE1',
          hoverColor: canStart ? '#FFFFFF' : '#F3DCE1',
          borderColor: canStart ? THEME.textBrown : '#C9A4AC',
          borderWeight: canStart ? 2 : 1.4,
          textColor: canStart ? THEME.textBrown : '#A88990',
          textSizeVal: 24,
          radius: 12
        });
        if (!canStart) {
          noStroke();
          fill(THEME.textMauve);
          textSize(14);
          textAlign(CENTER, CENTER);
          text(t('duo_need_two'), 640, 492);
        }
      } else {
        noStroke();
        fill(THEME.textMauve);
        textSize(20);
        textAlign(CENTER, CENTER);
        text(t('duo_waiting_host'), 640, 548);
      }

      drawPinkButton(this.btnLeaveRoom.x, this.btnLeaveRoom.y, this.btnLeaveRoom.w, this.btnLeaveRoom.h, t('duo_leave_room'), {
        fillColor: '#FADDE2',
        borderColor: '#C97A8B',
        borderWeight: 1.5,
        textColor: '#8B3A4B',
        textSizeVal: 18,
        radius: 10
      });
    }

    pop();
  },

  async handleMousePressed(vx, vy) {
    if (isPointInRect(vx, vy, this.btnBack.x, this.btnBack.y, this.btnBack.w, this.btnBack.h)) {
      MusicPlayer.playClick();
      if (GameState.duo.roomCode) {
        await FirebaseService.leaveRoom();
      }
      GameState.screen = SCREENS.DASHBOARD;
      this.syncInputPosition();
      return;
    }

    if (!GameState.duo.roomCode) {
      const onlineList = GameState.onlinePlayers || [];
      const maxShow = Math.min(onlineList.length, 6);
      for (let i = 0; i < maxShow; i++) {
        const p = onlineList[i];
        const ib = this.getInviteButtonRect(i);
        if (p.status === 'available' && isPointInRect(vx, vy, ib.x, ib.y, ib.w, ib.h)) {
          MusicPlayer.playClick();
          this.handleInvitePlayer(p);
          return;
        }
      }
      if (isPointInRect(vx, vy, this.btnCreate.x, this.btnCreate.y, this.btnCreate.w, this.btnCreate.h)) {
        MusicPlayer.playClick();
        this.handleCreateRoom();
      } else if (isPointInRect(vx, vy, this.btnJoin.x, this.btnJoin.y, this.btnJoin.w, this.btnJoin.h)) {
        MusicPlayer.playClick();
        this.handleJoinRoom();
      }
    } else {
      if (
        GameState.duo.isHost &&
        this.getOnlinePlayerCount() >= 2 &&
        isPointInRect(vx, vy, this.btnStartGame.x, this.btnStartGame.y, this.btnStartGame.w, this.btnStartGame.h)
      ) {
        MusicPlayer.playClick();
        this.handleStartDuo();
      } else if (
        isPointInRect(vx, vy, this.btnLeaveRoom.x, this.btnLeaveRoom.y, this.btnLeaveRoom.w, this.btnLeaveRoom.h)
      ) {
        MusicPlayer.playClick();
        await FirebaseService.leaveRoom();
        this.syncInputPosition();
      }
    }
  }
};
