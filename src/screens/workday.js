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
    { id: 'tea_black', name: 'Black Tea', color: '#D29263' },
    { id: 'tea_green', name: 'Green Tea', color: '#C6DCA3' },
    { id: 'tea_oolong', name: 'Oolong Tea', color: '#E2BA78' },
    { id: 'tea_jasmine', name: 'Jasmine Tea', color: '#ECE8B8' }
  ],
  FRUITS: [
    { id: 'fruit_strawberry', name: 'Strawberry' },
    { id: 'fruit_mango', name: 'Mango' },
    { id: 'fruit_peach', name: 'Peach' },
    { id: 'fruit_lemon', name: 'Lemon' }
  ],
  SIZES: ['Regular', 'Large'],
  SUGARS: SUGAR_LEVELS,
  ICES: ICE_LEVELS,

  // Coaster & Drag state
  coaster: { x: 202, y: 342 },
  draggingCup: false,
  dragPos: { x: 202, y: 342 },
  customerDropZone: { x: 265, y: 76, w: 150, h: 145 },
  pausedBlurCanvas: null,

  ensurePausedBlurLayer(sourceCanvas) {
    if (this.pausedBlurCanvas) return;
    const off = document.createElement('canvas');
    off.width = GameState.BASE_W;
    off.height = GameState.BASE_H;
    const octx = off.getContext('2d');
    octx.save();
    if ('filter' in octx) {
      octx.filter = 'blur(5px)';
    }
    octx.drawImage(sourceCanvas, 0, 0, GameState.BASE_W, GameState.BASE_H);
    octx.restore();
    this.pausedBlurCanvas = off;
  },

  // Hitboxes in 1280x720 virtual space
  btnEndDay: { x: 132, y: 11, w: 88, h: 34 },
  btnPause: { x: 228, y: 11, w: 92, h: 34 },
  btnSealer: { x: 20, y: 238, w: 112, h: 174 },
  btnStraws: { x: 274, y: 262, w: 72, h: 148 },
  btnIce: { x: 368, y: 266, w: 158, h: 142 },
  btnSugar: { x: 546, y: 266, w: 164, h: 142 },
  btnReset: { x: 22, y: 428, w: 118, h: 42 },
  btnColdCup: { x: 18, y: 500, w: 112, h: 142 },
  btnWarmCup: { x: 140, y: 500, w: 118, h: 142 },
  btnMilk: { x: 1055, y: 452, w: 205, h: 106 },
  btnSyrup: { x: 1075, y: 582, w: 195, h: 116 },

  getStationSide(upgradeId) {
    if (upgradeId === 'cup_sealer' || String(upgradeId).startsWith('fruit_')) {
      return 'left';
    }
    return 'right';
  },

  getMyDuoSide() {
    if (GameState.workday.mode !== 'duo') return null;
    const myUid =
      (typeof FirebaseService !== 'undefined' && FirebaseService.getAuth()?.currentUser?.uid) ||
      GameState.currentUid;
    return (GameState.duo.roles && GameState.duo.roles[myUid]) || null;
  },

  canControlStation(side) {
    if (GameState.workday.mode !== 'duo') return true;
    return this.getMyDuoSide() === side;
  },

  getUpgradeTime(upgradeId, fallback = 5.0) {
    const upg = UPGRADES_DATA.find((u) => u.id === upgradeId);
    if (!upg || !Array.isArray(upg.times) || upg.times.length === 0) return fallback;

    let lv = GameState.upgrades[upgradeId] || 1;
    const w = GameState.workday;
    if (w && w.mode === 'duo' && w.duoPlayerUpgrades && GameState.duo && GameState.duo.roles) {
      const side = this.getStationSide(upgradeId);
      const ownerUid = Object.keys(GameState.duo.roles).find((uid) => GameState.duo.roles[uid] === side);
      if (ownerUid && w.duoPlayerUpgrades[ownerUid]) {
        lv = w.duoPlayerUpgrades[ownerUid][upgradeId] || 1;
      }
    }

    const clamped = constrain(lv, 1, upg.times.length);
    return upg.times[clamped - 1];
  },

  getPrep(id, fallback = 5.0) {
    const prep = GameState.workday.prep;
    if (!prep[id]) {
      prep[id] = { state: 'idle', elapsed: 0, duration: this.getUpgradeTime(id, fallback) };
    }
    return prep[id];
  },

  resetMachines() {
    GameState.workday.prep = {};
    for (const u of UPGRADES_DATA) {
      GameState.workday.prep[u.id] = {
        state: 'idle',
        elapsed: 0,
        duration: this.getUpgradeTime(u.id, 5.0)
      };
    }
  },

  updateMachines(dt) {
    const w = GameState.workday;
    if (w.mode === 'duo' && !GameState.duo.isHost) {
      return;
    }

    const prep = w.prep;
    let changed = false;
    for (const id of Object.keys(prep)) {
      const st = prep[id];
      if (st.state === 'running') {
        st.elapsed += dt;
        if (st.elapsed >= st.duration) {
          st.elapsed = st.duration;
          if (id === 'cup_sealer') {
            st.state = 'idle';
            st.elapsed = 0;
            GameState.workday.drink.sealed = true;
            showToast(t('wd_toast_sealed'));
            changed = true;
          } else {
            st.state = 'ready';
            changed = true;
          }
        }
      }
    }

    // Update customer patience countdown (independent of main day timer)
    const cust = w.currentCustomer;
    if (
      (w.mode === 'day' || w.mode === 'duo') &&
      cust &&
      typeof cust.patience === 'number' &&
      w.customerAnim.phase === 'present' &&
      !w.feedback &&
      !w.orderSubmitted
    ) {
      cust.patience = Math.max(0, cust.patience - dt);
      if (cust.patience <= 0 && !cust.isAngry) {
        cust.isAngry = true;
        cust.orderCancelled = true;
        w.orderSubmitted = true;
        this.draggingCup = false;
        w.customerAnim.phase = 'leaving';
        showToast(t('wd_toast_angry_left'));
        changed = true;
      }
    }

    if (w.mode === 'duo' && GameState.duo.isHost) {
      this.pushDuoSnapshot(changed);
    }
  },

  lastDuoSyncAt: 0,

  buildDuoSnapshot(finished = false) {
    const w = GameState.workday;
    return {
      timeRemaining: w.timeRemaining,
      dailyCoins: w.dailyCoins,
      dailyGems: w.dailyGems,
      ordersCompleted: w.ordersCompleted,
      ordersCorrect: w.ordersCorrect,
      currentCustomer: w.currentCustomer ? { ...w.currentCustomer, toppings: [...(w.currentCustomer.toppings || [])] } : null,
      customerAnimPhase: w.customerAnim.phase,
      orderSubmitted: w.orderSubmitted,
      feedback: w.feedback ? { ...w.feedback } : null,
      lastMistakes: w.lastMistakes,
      drink: {
        ...w.drink,
        toppings: [...(w.drink.toppings || [])]
      },
      prep: JSON.parse(JSON.stringify(w.prep || {})),
      roles: { ...(GameState.duo.roles || {}) },
      playerUpgrades: JSON.parse(JSON.stringify(w.duoPlayerUpgrades || {})),
      started: Boolean(w.duoStarted),
      readyPlayers: { ...(w.readyPlayers || {}) },
      pausedBy: w.paused ? w.pausedBy : null,
      pausedByName: w.paused ? w.pausedByName : '',
      lastActionBy: GameState.currentUid || null,
      finished
    };
  },

  pushDuoSnapshot(force = false) {
    if (GameState.workday.mode !== 'duo' || typeof FirebaseService === 'undefined') return;
    const now = Date.now();
    if (!force && now - this.lastDuoSyncAt < 220) return;
    this.lastDuoSyncAt = now;
    FirebaseService.syncDuoState(this.buildDuoSnapshot(false));
  },

  createInitialDuoState(roles = {}, playerUpgrades = {}) {
    GameState.duo.roles = { ...roles };
    const w = GameState.workday;
    w.duoPlayerUpgrades = JSON.parse(JSON.stringify(playerUpgrades || {}));
    w.duoStarted = false;
    w.readyPlayers = {};
    w.pausedBy = null;
    w.pausedByName = '';
    this.startDay();
    w.mode = 'duo';
    w.duoStarted = false;
    w.readyPlayers = {};
    w.duoPlayerUpgrades = JSON.parse(JSON.stringify(playerUpgrades || {}));
    this.resetMachines();
    w.customerAnim = { phase: 'present', offsetX: 0 };
    return this.buildDuoSnapshot(false);
  },

  startDuoDay(remoteState) {
    const w = GameState.workday;
    w.mode = 'duo';
    w.activePreOrderId = null;
    w.paused = false;
    w.pausedBy = null;
    w.pausedByName = '';
    w.confirmExit = false;
    this.pausedBlurCanvas = null;
    w.activePopup = null;
    this.draggingCup = false;
    w.duoStarted = Boolean(remoteState && remoteState.started);
    w.readyPlayers = (remoteState && remoteState.readyPlayers) ? { ...remoteState.readyPlayers } : {};
    w.duoPlayerUpgrades = (remoteState && remoteState.playerUpgrades) ? JSON.parse(JSON.stringify(remoteState.playerUpgrades)) : {};
    if (remoteState && remoteState.roles) {
      GameState.duo.roles = { ...remoteState.roles };
    }
    this.resetMachines();
    this.resetDrink();
    if (remoteState) {
      this.applyDuoRemoteState(remoteState);
    }
  },

  applyDuoRemoteState(remote) {
    if (!remote) return;
    const w = GameState.workday;
    if (w.mode !== 'duo') return;

    if (remote.roles) {
      GameState.duo.roles = { ...remote.roles };
    }
    if (remote.playerUpgrades && Object.keys(w.duoPlayerUpgrades || {}).length === 0) {
      w.duoPlayerUpgrades = JSON.parse(JSON.stringify(remote.playerUpgrades));
      this.resetMachines();
    }

    // Shared Ready Screen synchronization
    w.readyPlayers = remote.readyPlayers ? { ...remote.readyPlayers } : {};
    if (remote.started) {
      w.duoStarted = true;
    } else if (GameState.duo.isHost) {
      const playerUids = Object.keys(GameState.duo.players || {});
      const allReady = playerUids.length >= 2 && playerUids.every((uid) => w.readyPlayers[uid] === true);
      if (allReady) {
        w.duoStarted = true;
        this.pushDuoSnapshot(true);
      }
    }

    // Shared Pause synchronization
    w.pausedBy = remote.pausedBy || null;
    w.pausedByName = remote.pausedByName || '';
    w.paused = Boolean(w.pausedBy);

    if (remote.finished && GameState.screen === SCREENS.WORKDAY && !GameState.duo.isHost) {
      w.dailyCoins = remote.dailyCoins || 0;
      w.dailyGems = remote.dailyGems || 0;
      w.ordersCompleted = remote.ordersCompleted || 0;
      w.ordersCorrect = remote.ordersCorrect || 0;
      this.finishDay(true);
      return;
    }

    if (remote.drink) {
      w.drink = {
        temp: remote.drink.temp || null,
        size: remote.drink.size || null,
        teaBase: remote.drink.teaBase || null,
        milk: Boolean(remote.drink.milk),
        syrup: Boolean(remote.drink.syrup),
        fruit: remote.drink.fruit || 'None',
        sugar: remote.drink.sugar || null,
        ice: remote.drink.ice || null,
        toppings: Array.isArray(remote.drink.toppings) ? [...remote.drink.toppings] : [],
        hasStraw: Boolean(remote.drink.hasStraw),
        sealed: Boolean(remote.drink.sealed)
      };
    }

    if (remote.prep && (!GameState.duo.isHost || !this._localPrepOverride)) {
      for (const id of Object.keys(remote.prep)) {
        if (!GameState.duo.isHost || remote.prep[id].state !== 'idle') {
          w.prep[id] = { ...remote.prep[id] };
        }
      }
    }

    if (!GameState.duo.isHost || (remote.orderSubmitted && !w.orderSubmitted) || (remote.ordersCompleted > w.ordersCompleted)) {
      if (typeof remote.timeRemaining === 'number' && !GameState.duo.isHost) w.timeRemaining = remote.timeRemaining;
      if (typeof remote.dailyCoins === 'number') w.dailyCoins = remote.dailyCoins;
      if (typeof remote.ordersCompleted === 'number') w.ordersCompleted = remote.ordersCompleted;
      if (typeof remote.ordersCorrect === 'number') w.ordersCorrect = remote.ordersCorrect;
      if (typeof remote.lastMistakes === 'number') w.lastMistakes = remote.lastMistakes;
      w.orderSubmitted = Boolean(remote.orderSubmitted);
      w.feedback = remote.feedback ? { ...remote.feedback } : null;
      if (remote.currentCustomer && !GameState.duo.isHost) {
        w.currentCustomer = {
          ...remote.currentCustomer,
          toppings: Array.isArray(remote.currentCustomer.toppings) ? [...remote.currentCustomer.toppings] : []
        };
      }
      if (remote.customerAnimPhase && !GameState.duo.isHost) {
        w.customerAnim.phase = remote.customerAnimPhase;
        if (remote.customerAnimPhase === 'present') w.customerAnim.offsetX = 0;
      }
    }
  },

  startDay() {
    const w = GameState.workday;
    w.mode = 'day';
    w.activePreOrderId = null;
    w.paused = false;
    w.confirmExit = false;
    this.pausedBlurCanvas = null;
    w.timeRemaining = 120; // 2 minutes
    w.startFlashTimer = 2.0; // Flash red for ~2 seconds at shift start
    w.dayCompleted = false;
    w.dailyCoins = 0;
    w.dailyGems = 0;
    w.ordersCompleted = 0;
    w.ordersCorrect = 0;
    w.activePopup = null;
    w.feedback = null;
    w.orderSubmitted = false;
    this.draggingCup = false;
    this.lastDrinkName = null;
    this.lastCharIdx = -1;
    this.resetMachines();
    this.spawnNextCustomer();
  },

  startPreOrder(preOrder) {
    const w = GameState.workday;
    w.mode = 'preorder';
    w.activePreOrderId = preOrder.id;
    w.paused = false;
    w.confirmExit = false;
    this.pausedBlurCanvas = null;
    w.dailyCoins = 0;
    w.dailyGems = 0;
    w.ordersCompleted = 0;
    w.ordersCorrect = 0;
    w.activePopup = null;
    w.feedback = null;
    w.orderSubmitted = false;
    this.draggingCup = false;
    this.resetMachines();
    this.resetDrink();
    w.currentCustomer = { ...preOrder, toppings: [...preOrder.toppings] };
    w.customerAnim = { phase: 'arriving', offsetX: -260 };
  },

  resetDrink() {
    GameState.workday.drink = {
      temp: null,
      size: null,
      teaBase: null,
      milk: false,
      syrup: false,
      fruit: 'None',
      sugar: null,
      ice: null,
      toppings: [],
      hasStraw: false,
      sealed: false
    };
    const sealer = this.getPrep('cup_sealer', 5.0);
    sealer.state = 'idle';
    sealer.elapsed = 0;
    this.draggingCup = false;
  },

  getUnlockedDrinks() {
    return getUnlockedDrinksList();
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

    const rewardVal = Number(chosen.price) || 20;
    const patienceMax = Math.round(constrain(56 - ((rewardVal - 16) / 34) * 28, 28, 56));
    GameState.workday.currentCustomer = {
      drinkName: temp === 'Warm' ? `Warm ${chosen.name}` : chosen.name,
      teaBase: chosen.teaBase,
      milk: Boolean(chosen.milk),
      syrup: Boolean(chosen.syrup),
      fruit: chosen.fruit || 'None',
      temp,
      size: sizes[Math.floor(Math.random() * sizes.length)],
      sugar,
      ice,
      toppings,
      reward: chosen.price,
      characterIdx: charIdx,
      patienceMax,
      patience: patienceMax,
      isAngry: false,
      orderCancelled: false
    };
    GameState.workday.orderSubmitted = false;
    GameState.workday.customerAnim = { phase: 'arriving', offsetX: -260 };
    this.resetDrink();
  },

  finishDay(fromRemote = false) {
    const w = GameState.workday;
    w.activePopup = null;
    w.paused = false;
    w.confirmExit = false;
    this.pausedBlurCanvas = null;
    this.draggingCup = false;

    // Business day only counts if at least 1 order was completed
    w.dayCompleted = w.ordersCompleted > 0;
    if (w.dayCompleted) {
      GameState.player.coins += w.dailyCoins;
      const gemReward =
        w.ordersCorrect >= 3 || (w.ordersCorrect >= 2 && w.ordersCorrect === w.ordersCompleted) ? 2 : 1;
      w.dailyGems = gemReward;
      GameState.player.gems += gemReward;
      savePlayerSession();
      if (typeof FirebaseService !== 'undefined' && GameState.currentUid) {
        FirebaseService.syncLeaderboardEntry();
      }
    } else {
      w.dailyCoins = 0;
      w.dailyGems = 0;
    }

    if (w.mode === 'duo' && typeof FirebaseService !== 'undefined') {
      if (GameState.duo.isHost && !fromRemote) {
        FirebaseService.syncDuoState(this.buildDuoSnapshot(true));
      }
      FirebaseService.leaveRoom();
    }

    GameState.screen = SCREENS.DAY_SUMMARY;
  },

  async abandonDay() {
    const w = GameState.workday;
    w.paused = false;
    w.confirmExit = false;
    this.pausedBlurCanvas = null;
    w.activePopup = null;
    w.feedback = null;
    w.dailyCoins = 0;
    w.dailyGems = 0;
    this.draggingCup = false;
    if (w.mode === 'duo' && typeof FirebaseService !== 'undefined') {
      await FirebaseService.triggerDuoExit();
    }
    GameState.screen = SCREENS.DASHBOARD;
    showToast(t('wd_toast_shift_exited'));
  },

  getTeaDispenserRect(i) {
    return { x: 734 + i * 130, y: 245, w: 114, h: 170 };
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
    if (d.teaBase === 'Jasmine Tea') return '#EFEBC0';
    return '#FDECEF';
  },

  drawTopHUD() {
    const w = GameState.workday;
    const isPreOrder = w.mode === 'preorder';

    if (!isPreOrder && !w.paused && !w.confirmExit) {
      const dt = Math.min(deltaTime, 100) / 1000;
      if (w.startFlashTimer > 0) {
        w.startFlashTimer = Math.max(0, w.startFlashTimer - dt);
      }
      if (!w.feedback && w.customerAnim.phase === 'present' && (w.mode !== 'duo' || (GameState.duo.isHost && w.duoStarted))) {
        w.timeRemaining = Math.max(0, w.timeRemaining - dt);
        if (w.timeRemaining <= 0) {
          this.finishDay();
          return;
        }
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
    text(isPreOrder ? t('wd_pre_order') : t('hud_day', { day: GameState.player.day }), 20, 28);

    drawPinkButton(
      this.btnEndDay.x + (isPreOrder ? 14 : 0),
      this.btnEndDay.y,
      this.btnEndDay.w,
      this.btnEndDay.h,
      isPreOrder ? t('common_back') : t('wd_exit'),
      {
        borderColor: THEME.borderMauve,
        borderWeight: 1.2,
        textColor: THEME.textBrown,
        textSizeVal: 15,
        radius: 17
      }
    );

    if (!isPreOrder) {
      drawPinkButton(this.btnPause.x, this.btnPause.y, this.btnPause.w, this.btnPause.h, w.paused ? t('wd_resume') : t('wd_pause'), {
        fillColor: w.paused ? '#F9D3DA' : THEME.buttonFill,
        borderColor: THEME.borderMauve,
        borderWeight: 1.2,
        textColor: THEME.textBrown,
        textSizeVal: 15,
        radius: 17
      });
    }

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

      const isStartFlash = w.startFlashTimer > 0 && Math.floor(w.startFlashTimer * 4) % 2 === 0;
      const isAlert = w.timeRemaining <= 15 || isStartFlash;

      fill(THEME.pillFill);
      stroke(isAlert ? '#D64564' : THEME.borderMauve);
      strokeWeight(isAlert ? 2 : 1.5);
      rect(555, 9, 170, 38, 19);

      noStroke();
      fill(isAlert ? '#D64564' : THEME.textBrown);
      textSize(20);
      textAlign(CENTER, CENTER);
      text(t('wd_time', { time: timeStr }), 640, 28);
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
    text(t('wd_orders_count', { n: w.ordersCompleted }), 950, 28);

    if (w.mode === 'duo') {
      const players = Object.values(GameState.duo.players || {});
      let px = 336;
      for (let i = 0; i < players.length && i < 2; i++) {
        const pl = players[i];
        const online = pl.online !== false;
        noStroke();
        fill(online ? '#6FBF73' : '#E45B63');
        ellipse(px, 28, 9, 9);
        fill(THEME.textBrown);
        textSize(13);
        textAlign(LEFT, CENTER);
        text(pl.name || 'Player', px + 8, 28);
        px += 96;
      }
    }

    drawCoinIcon(1082, 28, 13);
    noStroke();
    fill(THEME.textBrown);
    textAlign(RIGHT, CENTER);
    text(t('wd_coins_earned', { n: w.dailyCoins }), 1242, 28);
    pop();
  },

  drawCustomerAndBubble() {
    const w = GameState.workday;
    const cust = w.currentCustomer;
    if (!cust) return;

    // Animate customer arriving / leaving (frozen when paused or exit modal open)
    if (!w.paused && !w.confirmExit) {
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
    }

    let mood = 'waiting';
    if (cust.isAngry || cust.orderCancelled) {
      mood = 'angry';
    } else if (w.feedback || w.customerAnim.phase === 'leaving') {
      mood = w.lastMistakes === 0 ? 'happy' : 'sad';
    } else if (typeof cust.patienceMax === 'number' && cust.patienceMax > 0) {
      const ratio = cust.patience / cust.patienceMax;
      if (ratio <= 0.15) mood = 'angry';
      else if (ratio <= 0.35) mood = 'annoyed';
      else if (ratio <= 0.65) mood = 'impatient';
    }

    // Highlight drop zone when dragging the completed cup toward an active customer
    if (
      this.draggingCup &&
      w.customerAnim.phase === 'present' &&
      !cust.isAngry &&
      !cust.orderCancelled &&
      !w.orderSubmitted
    ) {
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

    // Compact vertical speech bubble above counter (y: 60..228)
    push();
    const topLabel = cust.toppings && cust.toppings.length > 0 ? cust.toppings.map(tData).join(', ') : t('none_word');
    const extras = [tData(cust.teaBase)];
    if (cust.milk) extras.push(tData('Milk'));
    if (cust.syrup) extras.push(tData('Syrup'));
    const teaLine = extras.join(' · ');
    const sugarText = tData(cust.sugar);
    const fruitLabel = cust.fruit && cust.fruit !== 'None' ? tData(cust.fruit) : t('none_word');

    const line1 = `${tData(cust.temp || 'Cold')} · ${tData(cust.size)}`;
    const line2 = `🧊 ${tData(cust.ice)} · 🍬 ${sugarText}`;
    const line3 = `🍃 ${teaLine}`;
    const line4 = t('wd_fruit_line', { fruit: fruitLabel, top: topLabel });

    // Adjust bubble width slightly if drink name, add-ins, or toppings are long
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(17);
    const displayDrinkName = tData(cust.drinkName);
    const titleNeedW = textWidth(displayDrinkName) + 92;
    textSize(12);
    const lineNeedW =
      Math.max(textWidth(line1) + 18, textWidth(line2), textWidth(line3), textWidth(line4)) + 34;
    const bw = constrain(Math.max(296, titleNeedW, lineNeedW), 296, 440);
    const bx = 432;
    const by = 64;
    const bh = 152;

    const borderCol = cust.isAngry ? '#D95B66' : '#BE8A95';
    fill('#FFF8FA');
    stroke(borderCol);
    strokeWeight(cust.isAngry ? 2.4 : 2);
    rect(bx, by, bw, bh, 14);

    // Bubble pointer
    fill('#FFF8FA');
    noStroke();
    triangle(bx + 2, by + 44, bx - 20, by + 55, bx + 2, by + 66);
    stroke(borderCol);
    strokeWeight(cust.isAngry ? 2.4 : 2);
    line(bx, by + 44, bx - 20, by + 55);
    line(bx - 20, by + 55, bx, by + 66);

    // Drink title + reward coin badge at top
    noStroke();
    fill(THEME.textBrown);
    textStyle(BOLD);
    textSize(17);
    textAlign(LEFT, TOP);
    text(displayDrinkName, bx + 14, by + 10);

    drawCoinIcon(bx + bw - 52, by + 20, 9);
    noStroke();
    fill(THEME.textBrown);
    textSize(13);
    textAlign(LEFT, CENTER);
    text(`${cust.reward}`, bx + bw - 38, by + 20);

    // Soft divider
    stroke('#F1CCD2');
    strokeWeight(1.2);
    line(bx + 12, by + 36, bx + bw - 12, by + 36);

    // Cute small icon helper for vertical list
    const drawMiniIcon = (ix, iy, kind) => {
      push();
      if (kind === 'cup') {
        fill('#FAD2DC');
        stroke('#B87B87');
        strokeWeight(1.2);
        quad(ix - 5, iy - 5, ix + 5, iy - 5, ix + 3.5, iy + 6, ix - 3.5, iy + 6);
      } else if (kind === 'tea') {
        fill('#9BC48D');
        stroke('#6E9462');
        strokeWeight(1.2);
        ellipse(ix, iy, 10, 7);
      } else if (kind === 'ice') {
        fill('#D8F0FA');
        stroke('#8BB8CA');
        strokeWeight(1.2);
        rect(ix - 5, iy - 5, 10, 10, 2);
      } else if (kind === 'pearl') {
        fill('#6E474C');
        noStroke();
        ellipse(ix - 2.5, iy + 1, 5, 5);
        ellipse(ix + 2.5, iy - 2, 5, 5);
      }
      pop();
    };

    // Compact vertical list:
    // Line 1: Cup temp & size
    // Line 2: Ice & sugar
    // Line 3: Tea & add-ins (kept as before)
    // Line 4: Fruit & toppings
    const rows = [
      { icon: 'cup', text: line1 },
      { icon: null, text: line2 },
      { icon: null, text: line3 },
      { icon: null, text: line4 }
    ];

    for (let r = 0; r < rows.length; r++) {
      const ry = by + 48 + r * 24;
      let textX = bx + 16;
      if (rows[r].icon) {
        drawMiniIcon(bx + 20, ry + 7, rows[r].icon);
        textX = bx + 34;
      }
      noStroke();
      fill(THEME.textBrown);
      textStyle(BOLD);
      textSize(12);
      textAlign(LEFT, CENTER);
      text(rows[r].text, textX, ry + 7);
    }

    // Slim vertical patience bar immediately to the right of the order bubble (decreases top -> bottom)
    if (typeof cust.patienceMax === 'number' && cust.patienceMax > 0) {
      const ratio = constrain(cust.patience / cust.patienceMax, 0, 1);
      const barX = bx + bw + 10;
      const barY = by + 8;
      const barW = 12;
      const barH = bh - 16;

      fill('#F3DCE1');
      stroke('#BE8A95');
      strokeWeight(1.4);
      rect(barX, barY, barW, barH, 6);

      const barCol =
        ratio > 0.65 ? '#6FBF73' : ratio > 0.35 ? '#F0C84B' : ratio > 0.15 ? '#F08C4B' : '#E45B63';
      if (ratio > 0) {
        const fillH = Math.max(6, barH * ratio);
        noStroke();
        fill(barCol);
        rect(barX + 1.5, barY + (barH - fillH) + 1, barW - 3, Math.max(4, fillH - 2), 5);
      }
    }
    pop();
  },

  drawStations() {
    const d = GameState.workday.drink;
    const vm = getVirtualMouse();

    const sealerPrep = this.getPrep('cup_sealer', 5.0);

    // Back-left Cup Sealer Machine (mandatory before serving!)
    push();
    const bs = this.btnSealer;
    const sealerHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, bs.x, bs.y, bs.w, bs.h);
    if (sealerHov) cursor(HAND);
    fill(sealerPrep.state === 'running' ? '#FFF5F7' : sealerHov ? '#FDECEF' : '#FCE4E8');
    stroke(d.sealed ? '#6D9E6D' : sealerPrep.state === 'running' ? THEME.textBrown : '#D48690');
    strokeWeight(sealerPrep.state === 'running' || d.sealed ? 2.4 : 1.8);
    rect(bs.x, bs.y, bs.w, bs.h, 8);

    noStroke();
    fill('#F7B9C3');
    rect(bs.x + 12, bs.y + 10, bs.w - 24, 18, 4);

    fill('#FFF8FA');
    stroke('#D79AA4');
    strokeWeight(1.4);
    rect(bs.x + 16, bs.y + 38, bs.w - 32, 86, 6);

    if (sealerPrep.state === 'running') {
      const ratio = sealerPrep.elapsed / sealerPrep.duration;
      fill('#F7A9B3');
      noStroke();
      rect(bs.x + 22, bs.y + 42 + ratio * 22, bs.w - 44, 10, 3);
      ShopArt.drawProgressBar(bs.x + 10, bs.y + 138, bs.w - 20, 20, ratio, 'Sealing...', false);
    } else {
      noStroke();
      fill(d.sealed ? '#4D7C4D' : THEME.textBrown);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(12);
      textAlign(CENTER, CENTER);
      text(d.sealed ? t('wd_sealed') : t('wd_cup_sealer'), bs.x + bs.w / 2, bs.y + 80);

      fill(THEME.textMauve);
      textSize(10);
      text(d.sealed ? t('wd_ready_to_serve') : t('wd_click_to_seal'), bs.x + bs.w / 2, bs.y + 148);
    }
    pop();

    // 4 Illustrated Tea Dispensers (Black, Green, Oolong, Jasmine — Independent Timers)
    for (let i = 0; i < this.TEA_BASES.length; i++) {
      const r = this.getTeaDispenserRect(i);
      const tea = this.TEA_BASES[i];
      const prep = this.getPrep(tea.id, 6.8);
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);
      if (hov) cursor(HAND);
      ShopArt.drawTeaDispenser(
        r.x,
        r.y,
        r.w,
        r.h,
        tea.name,
        tea.color,
        d.teaBase === tea.name || prep.state === 'ready',
        hov
      );
      if (prep.state === 'running') {
        ShopArt.drawProgressBar(r.x + 8, r.y + 146, r.w - 16, 18, prep.elapsed / prep.duration, t('wd_brewing'), false);
      } else if (prep.state === 'ready') {
        ShopArt.drawProgressBar(r.x + 8, r.y + 146, r.w - 16, 18, 1, t('wd_ready_pour'), true);
      }
    }

    // Ice Station (instant selection, no prep timer)
    push();
    const ir = this.btnIce;
    const iceHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, ir.x, ir.y, ir.w, ir.h);
    if (iceHov) cursor(HAND);
    fill(d.ice ? '#FFF7F9' : iceHov ? '#FDECEF' : '#FCE4E8');
    stroke(d.ice ? THEME.textBrown : '#D48690');
    strokeWeight(d.ice ? 2.2 : 1.8);
    rect(ir.x, ir.y, ir.w, ir.h, 8);

    fill('#E6F6FF');
    stroke('#A9CFE0');
    strokeWeight(1.4);
    rect(ir.x + 30, ir.y + 22, 24, 22, 4);
    rect(ir.x + 64, ir.y + 28, 24, 22, 4);
    rect(ir.x + 98, ir.y + 20, 24, 22, 4);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(13);
    textAlign(CENTER, CENTER);
    text(t('wd_ice_label', { val: tData(d.ice || 'None') }), ir.x + ir.w / 2, ir.y + 72);

    fill(THEME.textMauve);
    textSize(11);
    text(t('wd_click_ice'), ir.x + ir.w / 2, ir.y + 114);
    pop();

    // Sugar Station (instant selection, no prep timer)
    push();
    const sgr = this.btnSugar;
    const sugHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, sgr.x, sgr.y, sgr.w, sgr.h);
    if (sugHov) cursor(HAND);
    fill(d.sugar ? '#FFF7F9' : sugHov ? '#FDECEF' : '#FCE4E8');
    stroke(d.sugar ? THEME.textBrown : '#D48690');
    strokeWeight(d.sugar ? 2.2 : 1.8);
    rect(sgr.x, sgr.y, sgr.w, sgr.h, 8);

    fill('#FFF9FA');
    stroke('#D48690');
    strokeWeight(1.6);
    rect(sgr.x + 44, sgr.y + 22, 76, 36, 8);
    fill('#F7B9C3');
    rect(sgr.x + 40, sgr.y + 14, 84, 12, 5);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(12);
    textAlign(CENTER, CENTER);
    text(t('wd_sugar_label', { val: tData(d.sugar || 'None') }), sgr.x + sgr.w / 2, sgr.y + 76);

    fill(THEME.textMauve);
    textSize(11);
    text(t('wd_click_sugar'), sgr.x + sgr.w / 2, sgr.y + 114);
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
    text(d.hasStraw ? t('wd_straws_done') : t('wd_straws'), sr.x + sr.w / 2, sr.y + 92);
    pop();

    // Drink Assembly Coaster & Live Cup on Counter
    push();
    fill('#FDECEF');
    stroke('#D98C97');
    strokeWeight(2);
    ellipse(this.coaster.x, this.coaster.y + 62, 136, 36);

    if ((d.size || d.teaBase) && sealerPrep.state !== 'running') {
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
        fill(d.sealed ? '#4D7C4D' : THEME.textMauve);
        textFont('Quicksand');
        textStyle(BOLD);
        textSize(11);
        textAlign(CENTER, TOP);
        text(d.sealed ? t('wd_drag_customer') : t('wd_seal_first'), this.coaster.x, this.coaster.y + 84);
      }
    } else if (sealerPrep.state === 'running') {
      noStroke();
      fill(THEME.textMauve);
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(12);
      textAlign(CENTER, CENTER);
      text(t('wd_sealing_progress'), this.coaster.x, this.coaster.y + 18);
    } else {
      noStroke();
      fill('#B67D8A');
      textFont('Quicksand');
      textStyle(BOLD);
      textSize(13);
      textAlign(CENTER, CENTER);
      text(t('wd_pick_cup'), this.coaster.x, this.coaster.y + 18);
    }
    pop();

    // Clear Cup button (in former Serve button position)
    drawPinkButton(this.btnReset.x, this.btnReset.y, this.btnReset.w, this.btnReset.h, t('wd_clear_cup'), {
      borderColor: THEME.borderMauve,
      borderWeight: 1.4,
      textSizeVal: 15,
      radius: 21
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

    drawCupStack(this.btnColdCup, t('wd_cold_cup'), false, d.temp === 'Cold');
    drawCupStack(this.btnWarmCup, t('wd_warm_cup'), true, d.temp === 'Warm');

    // 2x2 Illustrated Fruit Bins (Individual Timed Prep)
    for (let i = 0; i < this.FRUITS.length; i++) {
      const r = this.getFruitBinRect(i);
      const fruitObj = this.FRUITS[i];
      const prep = this.getPrep(fruitObj.id, 6.0);
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);
      if (hov) cursor(HAND);
      ShopArt.drawFruitBin(r.x, r.y, r.w, r.h, fruitObj.name, d.fruit === fruitObj.name || prep.state === 'ready', hov);

      if (prep.state === 'running') {
        ShopArt.drawProgressBar(r.x + 10, r.y + 6, r.w - 20, 16, prep.elapsed / prep.duration, t('wd_cutting'), false);
      } else if (prep.state === 'ready') {
        ShopArt.drawProgressBar(r.x + 10, r.y + 6, r.w - 20, 16, 1, t('wd_ready_add'), true);
      }
    }

    // 2x3 Illustrated Topping Bins (Individual Timed Prep)
    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      const r = this.getToppingBinRect(i);
      const topItem = TOPPINGS_DATA[i];
      const prep = this.getPrep(`top_${topItem.id}`, 6.8);
      const hov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, r.x, r.y, r.w, r.h);
      if (hov) cursor(HAND);
      ShopArt.drawToppingBin(r.x, r.y, r.w, r.h, topItem, d.toppings.includes(topItem.name) || prep.state === 'ready', hov);

      if (prep.state === 'running') {
        ShopArt.drawProgressBar(r.x + 10, r.y + 6, r.w - 20, 16, prep.elapsed / prep.duration, t('wd_cooking'), false);
      } else if (prep.state === 'ready') {
        ShopArt.drawProgressBar(r.x + 10, r.y + 6, r.w - 20, 16, 1, t('wd_ready_add'), true);
      }
    }

    // Bottom-right: Milk Dispenser (Individual Timed Prep)
    push();
    const mr = this.btnMilk;
    const milkPrep = this.getPrep('milk', 4.8);
    const milkHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, mr.x, mr.y, mr.w, mr.h);
    if (milkHov) cursor(HAND);
    fill(d.milk || milkPrep.state === 'ready' ? '#FFF7F9' : milkHov ? '#FDECEF' : '#FCE4E8');
    stroke(milkPrep.state === 'ready' ? '#6D9E6D' : d.milk ? THEME.textBrown : '#D18E98');
    strokeWeight(milkPrep.state === 'ready' || d.milk ? 2.4 : 1.8);
    quad(mr.x, mr.y, mr.x + mr.w - 10, mr.y, mr.x + mr.w, mr.y + mr.h, mr.x + 12, mr.y + mr.h);

    fill('#FFFDF9');
    stroke('#C998A2');
    strokeWeight(1.4);
    rect(mr.x + 76, mr.y + 14, 52, 48, 6);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(13);
    textAlign(CENTER, BOTTOM);
    text(d.milk ? t('wd_milk_done') : t('wd_milk_disp'), mr.x + mr.w / 2, mr.y + mr.h - 24);

    if (milkPrep.state === 'running') {
      ShopArt.drawProgressBar(mr.x + 28, mr.y + mr.h - 22, mr.w - 52, 16, milkPrep.elapsed / milkPrep.duration, t('wd_pouring'), false);
    } else if (milkPrep.state === 'ready') {
      ShopArt.drawProgressBar(mr.x + 28, mr.y + mr.h - 22, mr.w - 52, 16, 1, t('wd_ready_add'), true);
    }
    pop();

    // Bottom-right: Syrup Dispenser (former Sugar position)
    push();
    const syr = this.btnSyrup;
    const syrPrep = this.getPrep('syrup', 4.8);
    const syrHov = !GameState.workday.activePopup && isPointInRect(vm.x, vm.y, syr.x, syr.y, syr.w, syr.h);
    if (syrHov) cursor(HAND);
    fill(d.syrup || syrPrep.state === 'ready' ? '#FFF7F9' : syrHov ? '#FDECEF' : '#FCE4E8');
    stroke(syrPrep.state === 'ready' ? '#6D9E6D' : d.syrup ? THEME.textBrown : '#D18E98');
    strokeWeight(syrPrep.state === 'ready' || d.syrup ? 2.4 : 1.8);
    quad(syr.x, syr.y, syr.x + syr.w - 8, syr.y, syr.x + syr.w, syr.y + syr.h, syr.x + 12, syr.y + syr.h);

    fill('#F7D29C');
    stroke('#C998A2');
    strokeWeight(1.4);
    rect(syr.x + 74, syr.y + 18, 44, 50, 8);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(13);
    textAlign(CENTER, BOTTOM);
    text(d.syrup ? t('wd_syrup_done') : t('wd_syrup_disp'), syr.x + syr.w / 2, syr.y + syr.h - 26);

    if (syrPrep.state === 'running') {
      ShopArt.drawProgressBar(syr.x + 26, syr.y + syr.h - 22, syr.w - 48, 16, syrPrep.elapsed / syrPrep.duration, t('wd_pumping'), false);
    } else if (syrPrep.state === 'ready') {
      ShopArt.drawProgressBar(syr.x + 26, syr.y + syr.h - 22, syr.w - 48, 16, 1, t('wd_ready_add'), true);
    }
    pop();
  },

  getPopupConfig() {
    const type = GameState.workday.activePopup;
    if (type === 'cup') {
      const cx = GameState.workday.drink.temp === 'Cold' ? 138 : 266;
      return { title: t('wd_popup_cup'), options: this.SIZES, x: cx, y: 500, w: 242, h: 98, cols: 2 };
    }
    if (type === 'ice') {
      return { title: t('wd_popup_ice'), options: this.ICES, x: 326, y: 416, w: 242, h: 192, cols: 2 };
    }
    if (type === 'sugar') {
      return { title: t('wd_popup_sugar'), options: this.SUGARS, x: 496, y: 416, w: 266, h: 254, cols: 1 };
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

      drawPinkButton(br.x, br.y, br.w, br.h, tData(opt), {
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

    if (!GameState.workday.paused && !GameState.workday.confirmExit) {
      fb.timer -= Math.min(deltaTime, 100) / 1000;
      if (fb.timer <= 0) {
        GameState.workday.feedback = null;
        GameState.workday.customerAnim.phase = 'leaving';
        return;
      }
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
    if (!cust || cust.isAngry || cust.orderCancelled) return;

    if (!d.size || !d.teaBase) {
      showToast(t('wd_toast_pick_tea_seal'));
      return;
    }
    if (!d.sealed) {
      showToast(t('wd_seal_first'));
      return;
    }

    w.orderSubmitted = true;
    if (typeof MusicPlayer !== 'undefined') {
      MusicPlayer.playServeRing();
    }

    const mismatches = [];
    if (d.size !== cust.size) mismatches.push('Size');
    if (d.temp !== (cust.temp || 'Cold')) mismatches.push('Temperature');
    if (d.teaBase !== cust.teaBase) mismatches.push('Tea Base');
    if (Boolean(d.milk) !== Boolean(cust.milk)) mismatches.push('Milk');
    if (Boolean(d.syrup) !== Boolean(cust.syrup)) mismatches.push('Syrup');
    if (d.fruit !== cust.fruit) mismatches.push('Fruit');
    if ((d.sugar || 'None') !== cust.sugar) mismatches.push('Sugar');
    if ((d.ice || 'None') !== cust.ice) mismatches.push('Ice');

    const reqTop = [...cust.toppings].sort();
    const gotTop = [...d.toppings].sort();
    if (reqTop.length !== gotTop.length || reqTop.some((v, idx) => v !== gotTop[idx])) {
      mismatches.push('Toppings');
    }
    if (!d.hasStraw) {
      mismatches.push('Straw');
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

    if (w.mode === 'preorder' && w.activePreOrderId !== null) {
      GameState.player.coins += earned;
      GameState.preOrders = GameState.preOrders.filter((o) => o.id !== w.activePreOrderId);
      savePlayerSession();
    }

    if (mistakes === 0) {
      w.feedback = {
        mistakes: 0,
        title: t('wd_perfect', { n: earned }),
        detail: t('wd_perfect_detail', { drink: tData(cust.drinkName) }),
        timer: 1.4
      };
    } else {
      w.feedback = {
        mistakes,
        title: t('wd_good_try', { n: earned, pct: Math.round(multiplier * 100) }),
        detail: t('wd_check_items', { items: mismatches.map(tData).join(', ') }),
        timer: 1.7
      };
    }

    // Clear the cup immediately upon serving so it disappears right away
    this.resetDrink();

    if (w.mode === 'duo') {
      this.pushDuoSnapshot(true);
    }
  },

  drawPauseOverlay() {
    if (!GameState.workday.paused) return;

    push();
    noStroke();
    fill(90, 55, 62, 95);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 400;
    const mh = 210;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(mx, my, mw, mh, 12);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(34);
    textAlign(CENTER, TOP);
    text(t('wd_paused_title'), GameState.BASE_W / 2, my + 24);

    if (GameState.workday.mode === 'duo' && GameState.workday.pausedBy) {
      const myUid =
        (typeof FirebaseService !== 'undefined' && FirebaseService.getAuth()?.currentUser?.uid) ||
        GameState.currentUid;
      if (GameState.workday.pausedBy !== myUid) {
        fill('#9B4D5B');
        textSize(16);
        text(t('wd_partner_paused'), GameState.BASE_W / 2, my + 74);
      }
    }

    drawPinkButton(mx + (mw - 220) / 2, my + mh - 74, 220, 48, t('wd_resume'), {
      fillColor: '#FFF5F7',
      hoverColor: '#FFFFFF',
      borderColor: THEME.textBrown,
      borderWeight: 1.8,
      textColor: THEME.textBrown,
      textSizeVal: 22,
      radius: 8
    });
    pop();
  },

  drawExitOverlay() {
    if (!GameState.workday.confirmExit) return;

    push();
    noStroke();
    fill(90, 55, 62, 95);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 470;
    const mh = 230;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2);
    rect(mx, my, mw, mh, 12);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(24);
    textAlign(CENTER, TOP);
    text(t('wd_exit_title'), GameState.BASE_W / 2, my + 30);

    fill(THEME.textMauve);
    textStyle(NORMAL);
    textSize(16);
    text(t('wd_exit_desc'), GameState.BASE_W / 2, my + 74);

    drawPinkButton(mx + 44, my + mh - 70, 178, 46, t('wd_resume'), {
      fillColor: '#FFF5F7',
      hoverColor: '#FFFFFF',
      borderColor: THEME.textBrown,
      borderWeight: 1.6,
      textColor: THEME.textBrown,
      textSizeVal: 19,
      radius: 8
    });

    drawPinkButton(mx + mw - 222, my + mh - 70, 178, 46, t('wd_exit'), {
      fillColor: '#FADDE2',
      hoverColor: '#FDECEF',
      borderColor: '#C97A8B',
      borderWeight: 1.6,
      textColor: '#8B3A4B',
      textSizeVal: 19,
      radius: 8
    });
    pop();
  },

  drawDuoZoneOverlays() {
    if (GameState.workday.mode !== 'duo') return;
    push();

    // Visible stepped vertical dividing line separating Left (Yellow) and Right (Blue)
    const ctx = drawingContext;
    ctx.save();
    ctx.setLineDash([8, 6]);
    stroke('#BE8A95');
    strokeWeight(2.5);
    line(722, 232, 722, 434);
    line(626, 434, 722, 434);
    line(626, 434, 626, 712);
    ctx.restore();

    const drawGlow = (r, colHex, pad = 2) => {
      noFill();
      stroke(colHex);
      strokeWeight(2.4);
      rect(r.x - pad, r.y - pad, r.w + pad * 2, r.h + pad * 2, 10);
    };

    const yellow = '#F2C94C';
    const blue = '#56CCF2';

    // Left Player (Yellow) equipment outlines
    drawGlow(this.btnSealer, yellow);
    drawGlow(this.btnReset, yellow);
    drawGlow(this.btnColdCup, yellow);
    drawGlow(this.btnWarmCup, yellow);
    drawGlow(this.btnStraws, yellow);
    drawGlow(this.btnIce, yellow);
    drawGlow(this.btnSugar, yellow);
    for (let i = 0; i < this.FRUITS.length; i++) {
      drawGlow(this.getFruitBinRect(i), yellow);
    }

    // Right Player (Blue) equipment outlines
    for (let i = 0; i < this.TEA_BASES.length; i++) {
      drawGlow(this.getTeaDispenserRect(i), blue);
    }
    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      drawGlow(this.getToppingBinRect(i), blue);
    }
    drawGlow(this.btnMilk, blue);
    drawGlow(this.btnSyrup, blue);

    // Role side badges
    noStroke();
    fill(yellow);
    rect(16, 206, 126, 22, 11);
    fill('#5A4312');
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(12);
    textAlign(CENTER, CENTER);
    text(t('wd_yellow_badge'), 79, 217);

    fill(blue);
    rect(1136, 206, 128, 22, 11);
    fill('#12445A');
    text(t('wd_blue_badge'), 1200, 217);

    pop();
  },

  drawDuoReadyOverlay() {
    const w = GameState.workday;
    if (w.mode !== 'duo' || w.duoStarted) return;

    push();
    noStroke();
    fill(90, 55, 62, 105);
    rect(0, 0, GameState.BASE_W, GameState.BASE_H);

    const mw = 620;
    const mh = 450;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;

    fill('#FCE7EA');
    stroke('#BE8A95');
    strokeWeight(2.4);
    rect(mx, my, mw, mh, 16);

    noStroke();
    fill(THEME.textBrown);
    textFont('Quicksand');
    textStyle(BOLD);
    textSize(30);
    textAlign(CENTER, TOP);
    text(t('wd_ready_title'), GameState.BASE_W / 2, my + 24);

    fill(THEME.textMauve);
    textSize(16);
    text(t('wd_ready_duration'), GameState.BASE_W / 2, my + 66);

    const players = GameState.duo.players || {};
    const roles = GameState.duo.roles || {};
    const myUid =
      (typeof FirebaseService !== 'undefined' && FirebaseService.getAuth()?.currentUser?.uid) ||
      GameState.currentUid;
    const uids = Object.keys(players);

    for (let i = 0; i < Math.min(uids.length, 2); i++) {
      const uid = uids[i];
      const info = players[uid] || {};
      const side = roles[uid] || (i === 0 ? 'left' : 'right');
      const isLeft = side === 'left';
      const isReady = Boolean(w.readyPlayers && w.readyPlayers[uid]);
      const cy = my + 104 + i * 116;

      fill('#FFF7F9');
      stroke(isLeft ? '#F2C94C' : '#56CCF2');
      strokeWeight(2.5);
      rect(mx + 32, cy, mw - 64, 98, 12);

      noStroke();
      fill(isLeft ? '#F2C94C' : '#56CCF2');
      ellipse(mx + 60, cy + 32, 18, 18);

      fill(THEME.textBrown);
      textSize(20);
      textAlign(LEFT, CENTER);
      text(
        `${info.name || 'Player'}${uid === myUid ? t('you_tag') : ''} — ${isLeft ? t('wd_role_yellow') : t('wd_role_blue')}`,
        mx + 80,
        cy + 32
      );

      fill(isReady ? '#4E8F52' : THEME.textMauve);
      textSize(15);
      textAlign(RIGHT, CENTER);
      text(isReady ? t('wd_ready_status') : t('wd_waiting_status'), mx + mw - 52, cy + 32);

      fill(THEME.textMauve);
      textStyle(NORMAL);
      textSize(13);
      textAlign(LEFT, CENTER);
      text(
        isLeft ? t('wd_ctrl_yellow') : t('wd_ctrl_blue'),
        mx + 50,
        cy + 70
      );
      textStyle(BOLD);
    }

    const iAmReady = Boolean(w.readyPlayers && myUid && w.readyPlayers[myUid]);
    drawPinkButton(mx + (mw - 240) / 2, my + mh - 74, 240, 50, iAmReady ? t('wd_waiting_partner_btn') : t('wd_im_ready'), {
      fillColor: iAmReady ? '#F3DCE1' : THEME.buttonHover,
      hoverColor: iAmReady ? '#F3DCE1' : '#FFFFFF',
      borderColor: iAmReady ? '#C9A4AC' : THEME.textBrown,
      borderWeight: 2,
      textColor: iAmReady ? '#A88990' : THEME.textBrown,
      textSizeVal: 20,
      radius: 12
    });
    pop();
  },

  drawWorkplace() {
    ShopArt.drawCafeBackdrop();
    this.drawCustomerAndBubble();
    this.drawStations();
    this.drawDuoZoneOverlays();
    this.drawTopHUD();
    this.drawPopup();
    this.drawFeedbackBanner();
  },

  draw() {
    const w = GameState.workday;
    const isFrozen = w.paused || w.confirmExit || (w.mode === 'duo' && !w.duoStarted);
    const dt = Math.min(deltaTime, 100) / 1000;

    if (!isFrozen) {
      this.pausedBlurCanvas = null;
      this.updateMachines(dt);
      this.drawWorkplace();
    } else {
      if (!this.pausedBlurCanvas) {
        this.drawWorkplace();
        this.ensurePausedBlurLayer(drawingContext.canvas);
      }
      drawingContext.drawImage(this.pausedBlurCanvas, 0, 0, GameState.BASE_W, GameState.BASE_H);
    }

    this.drawPauseOverlay();
    this.drawExitOverlay();
    this.drawDuoReadyOverlay();
  },

  handleMousePressed(vx, vy) {
    const w = GameState.workday;
    const isDuo = w.mode === 'duo' && typeof FirebaseService !== 'undefined';
    const prevDrink = JSON.stringify(w.drink);
    const prevPrep = JSON.stringify(w.prep);
    const prevStateSig = `${w.paused}|${w.confirmExit}|${w.activePopup}|${this.draggingCup}|${GameState.screen}`;

    this._handleMousePressedInner(vx, vy);

    const curDrink = JSON.stringify(w.drink);
    const curPrep = JSON.stringify(w.prep);
    const curStateSig = `${w.paused}|${w.confirmExit}|${w.activePopup}|${this.draggingCup}|${GameState.screen}`;

    if (
      typeof MusicPlayer !== 'undefined' &&
      (curDrink !== prevDrink || curPrep !== prevPrep || curStateSig !== prevStateSig)
    ) {
      MusicPlayer.playClick();
    }

    if (isDuo) {
      if (curDrink !== prevDrink) {
        FirebaseService.syncDuoDrink(w.drink);
      }
      if (curPrep !== prevPrep) {
        for (const id of Object.keys(w.prep)) {
          const cur = w.prep[id];
          FirebaseService.syncDuoPrep(id, cur);
        }
      }
    }
  },

  _handleMousePressedInner(vx, vy) {
    const w = GameState.workday;

    if (w.mode === 'duo' && !w.duoStarted) {
      const mw = 620;
      const mh = 450;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;
      if (isPointInRect(vx, vy, mx + (mw - 240) / 2, my + mh - 74, 240, 50)) {
        if (typeof FirebaseService !== 'undefined') {
          FirebaseService.setDuoReady();
        }
      }
      return;
    }

    if (w.paused) {
      const mw = 400;
      const mh = 210;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;
      if (isPointInRect(vx, vy, mx + (mw - 220) / 2, my + mh - 74, 220, 48)) {
        w.paused = false;
        w.pausedBy = null;
        w.pausedByName = '';
        if (w.mode === 'duo' && typeof FirebaseService !== 'undefined') {
          FirebaseService.setDuoPaused(false);
        }
      }
      return;
    }

    if (w.confirmExit) {
      const mw = 470;
      const mh = 230;
      const mx = (GameState.BASE_W - mw) / 2;
      const my = (GameState.BASE_H - mh) / 2;
      if (isPointInRect(vx, vy, mx + 44, my + mh - 70, 178, 46)) {
        w.confirmExit = false;
        return;
      }
      if (isPointInRect(vx, vy, mx + mw - 222, my + mh - 70, 178, 46)) {
        this.abandonDay();
      }
      return;
    }

    if (w.feedback) return;

    const prevPopup = w.activePopup;
    const prevCupTemp = w.drink.temp;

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

    if (w.mode !== 'preorder' && isPointInRect(vx, vy, this.btnPause.x, this.btnPause.y, this.btnPause.w, this.btnPause.h)) {
      w.paused = !w.paused;
      this.draggingCup = false;
      if (w.mode === 'duo' && typeof FirebaseService !== 'undefined') {
        const myUid = FirebaseService.getAuth()?.currentUser?.uid || GameState.currentUid;
        w.pausedBy = w.paused ? myUid : null;
        w.pausedByName = w.paused ? GameState.player.name : '';
        FirebaseService.setDuoPaused(w.paused);
      }
      return;
    }

    const endBtnX = this.btnEndDay.x + (w.mode === 'preorder' ? 14 : 0);
    if (isPointInRect(vx, vy, endBtnX, this.btnEndDay.y, this.btnEndDay.w, this.btnEndDay.h)) {
      if (w.mode === 'preorder') {
        w.activePopup = null;
        this.draggingCup = false;
        GameState.screen = SCREENS.DASHBOARD;
      } else {
        w.confirmExit = true;
        this.draggingCup = false;
      }
      return;
    }

    // Start dragging the live cup if it's on the coaster (Left / Yellow only in Duo)
    if (
      (w.drink.size || w.drink.teaBase) &&
      isPointInRect(vx, vy, this.coaster.x - 55, this.coaster.y - 65, 110, 140)
    ) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      this.draggingCup = true;
      this.dragPos = { x: vx, y: vy };
      return;
    }

    if (isPointInRect(vx, vy, this.btnReset.x, this.btnReset.y, this.btnReset.w, this.btnReset.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      this.resetDrink();
      showToast(t('wd_toast_cup_cleared'));
      return;
    }

    if (isPointInRect(vx, vy, this.btnColdCup.x, this.btnColdCup.y, this.btnColdCup.w, this.btnColdCup.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      w.drink.temp = 'Cold';
      w.activePopup = prevPopup === 'cup' && prevCupTemp === 'Cold' ? null : 'cup';
      return;
    }
    if (isPointInRect(vx, vy, this.btnWarmCup.x, this.btnWarmCup.y, this.btnWarmCup.w, this.btnWarmCup.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      w.drink.temp = 'Warm';
      w.activePopup = prevPopup === 'cup' && prevCupTemp === 'Warm' ? null : 'cup';
      return;
    }

    // Cup Sealer click (Left / Yellow)
    if (isPointInRect(vx, vy, this.btnSealer.x, this.btnSealer.y, this.btnSealer.w, this.btnSealer.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      const sealer = this.getPrep('cup_sealer', 5.0);
      if (sealer.state === 'running') return;
      if (!w.drink.size || !w.drink.teaBase) {
        showToast(t('wd_toast_pick_tea_seal'));
        return;
      }
      if (w.drink.sealed) {
        showToast(t('wd_toast_already_sealed'));
        return;
      }
      sealer.state = 'running';
      sealer.elapsed = 0;
      return;
    }

    // 4 Tea Dispensers (Right / Blue)
    for (let i = 0; i < this.TEA_BASES.length; i++) {
      const r = this.getTeaDispenserRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        if (!this.canControlStation('right')) {
          showToast(t('wd_toast_blue_only'));
          return;
        }
        const tea = this.TEA_BASES[i];
        const prep = this.getPrep(tea.id, 6.8);
        if (prep.state === 'running') {
          showToast(`${tData(tea.name)} ${t('wd_brewing')}...`);
          return;
        }
        if (prep.state === 'ready') {
          if (!w.drink.size) {
            showToast(t('wd_toast_pick_cup_pour'));
            return;
          }
          w.drink.teaBase = tea.name;
          prep.state = 'idle';
          prep.elapsed = 0;
          return;
        }
        prep.state = 'running';
        prep.elapsed = 0;
        return;
      }
    }

    // 4 Fruit Bins (Left / Yellow)
    for (let i = 0; i < this.FRUITS.length; i++) {
      const r = this.getFruitBinRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        if (!this.canControlStation('left')) {
          showToast(t('wd_toast_yellow_only'));
          return;
        }
        const fruitObj = this.FRUITS[i];
        const prep = this.getPrep(fruitObj.id, 6.0);
        if (prep.state === 'running') {
          showToast(`${t('wd_cutting')} ${tData(fruitObj.name)}...`);
          return;
        }
        if (prep.state === 'ready') {
          w.drink.fruit = fruitObj.name;
          prep.state = 'idle';
          prep.elapsed = 0;
          return;
        }
        prep.state = 'running';
        prep.elapsed = 0;
        return;
      }
    }

    // 6 Topping Bins (Right / Blue)
    for (let i = 0; i < TOPPINGS_DATA.length; i++) {
      const r = this.getToppingBinRect(i);
      if (isPointInRect(vx, vy, r.x, r.y, r.w, r.h)) {
        if (!this.canControlStation('right')) {
          showToast(t('wd_toast_blue_only'));
          return;
        }
        const topItem = TOPPINGS_DATA[i];
        const idx = w.drink.toppings.indexOf(topItem.name);
        if (idx >= 0) {
          w.drink.toppings.splice(idx, 1);
          return;
        }
        if (w.drink.toppings.length >= 2) {
          showToast(t('wd_toast_max_toppings'));
          return;
        }
        const prep = this.getPrep(`top_${topItem.id}`, 6.8);
        if (prep.state === 'running') {
          showToast(`${t('wd_cooking')} ${tData(topItem.name)}...`);
          return;
        }
        if (prep.state === 'ready') {
          w.drink.toppings.push(topItem.name);
          prep.state = 'idle';
          prep.elapsed = 0;
          return;
        }
        prep.state = 'running';
        prep.elapsed = 0;
        return;
      }
    }

    if (isPointInRect(vx, vy, this.btnStraws.x, this.btnStraws.y, this.btnStraws.w, this.btnStraws.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      w.drink.hasStraw = !w.drink.hasStraw;
      return;
    }

    // Ice Station (Left / Yellow)
    if (isPointInRect(vx, vy, this.btnIce.x, this.btnIce.y, this.btnIce.w, this.btnIce.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      w.activePopup = prevPopup === 'ice' ? null : 'ice';
      return;
    }

    // Sugar Station (Left / Yellow)
    if (isPointInRect(vx, vy, this.btnSugar.x, this.btnSugar.y, this.btnSugar.w, this.btnSugar.h)) {
      if (!this.canControlStation('left')) {
        showToast(t('wd_toast_yellow_only'));
        return;
      }
      w.activePopup = prevPopup === 'sugar' ? null : 'sugar';
      return;
    }

    // Milk Dispenser (Right / Blue)
    if (isPointInRect(vx, vy, this.btnMilk.x, this.btnMilk.y, this.btnMilk.w, this.btnMilk.h)) {
      if (!this.canControlStation('right')) {
        showToast(t('wd_toast_blue_only'));
        return;
      }
      const prep = this.getPrep('milk', 4.8);
      if (prep.state === 'running') {
        showToast(t('wd_pouring'));
        return;
      }
      if (prep.state === 'ready') {
        w.drink.milk = true;
        prep.state = 'idle';
        prep.elapsed = 0;
        return;
      }
      prep.state = 'running';
      prep.elapsed = 0;
      return;
    }

    // Syrup Dispenser (Right / Blue)
    if (isPointInRect(vx, vy, this.btnSyrup.x, this.btnSyrup.y, this.btnSyrup.w, this.btnSyrup.h)) {
      if (!this.canControlStation('right')) {
        showToast(t('wd_toast_blue_only'));
        return;
      }
      const prep = this.getPrep('syrup', 4.8);
      if (prep.state === 'running') {
        showToast(t('wd_pumping'));
        return;
      }
      if (prep.state === 'ready') {
        w.drink.syrup = true;
        prep.state = 'idle';
        prep.elapsed = 0;
        return;
      }
      prep.state = 'running';
      prep.elapsed = 0;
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
