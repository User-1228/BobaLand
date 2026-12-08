// Main p5.js entry point & screen router for BobaLand

function setup() {
  const canvas = createCanvas(GameState.BASE_W, GameState.BASE_H);
  canvas.parent('game-container');
  loadPlayerSession();
  if (typeof FirebaseService !== 'undefined') {
    FirebaseService.initAuthListener();
  }
  updateViewport();
}

function windowResized() {
  updateViewport();
  WelcomeScreen.syncInputsPosition();
  if (typeof DuoScreen !== 'undefined') {
    DuoScreen.syncInputPosition();
  }
  DashboardScreen.radialBlurCanvas = null;
  WorkdayScreen.pausedBlurCanvas = null;
}

function draw() {
  cursor(ARROW);
  if (typeof MusicPlayer !== 'undefined') {
    MusicPlayer.syncPlaybackState();
  }

  push();
  scale(Viewport.scale);

  switch (GameState.screen) {
    case SCREENS.WELCOME:
      WelcomeScreen.draw();
      break;
    case SCREENS.DASHBOARD:
      DashboardScreen.draw();
      break;
    case SCREENS.MENU:
      MenuScreen.draw();
      break;
    case SCREENS.SHOP:
      ShopModalsScreen.drawShop();
      break;
    case SCREENS.UPGRADE:
      ShopModalsScreen.drawUpgrade();
      break;
    case SCREENS.LEADERBOARD:
      LeaderboardScreen.draw();
      break;
    case SCREENS.DUO:
      DuoScreen.draw();
      break;
    case SCREENS.WORKDAY:
      WorkdayScreen.draw();
      break;
    case SCREENS.DAY_SUMMARY:
      DaySummaryScreen.draw();
      break;
    default:
      DashboardScreen.draw();
  }

  drawInvitePopup();
  drawToast();
  pop();
}

function drawInvitePopup() {
  const inv = GameState.incomingInvite;
  if (!inv || GameState.screen === SCREENS.WORKDAY || GameState.screen === SCREENS.WELCOME) return;

  const secsLeft = Math.ceil(((inv.expiresAt || 0) - Date.now()) / 1000);
  if (secsLeft <= 0) {
    if (typeof FirebaseService !== 'undefined') {
      FirebaseService.declineInvitation(true);
    } else {
      GameState.incomingInvite = null;
    }
    return;
  }

  push();
  noStroke();
  fill(90, 55, 62, 85);
  rect(0, 0, GameState.BASE_W, GameState.BASE_H);

  const mw = 460;
  const mh = 230;
  const mx = (GameState.BASE_W - mw) / 2;
  const my = (GameState.BASE_H - mh) / 2;

  fill('#FCE7EA');
  stroke(THEME.borderMauve);
  strokeWeight(2.2);
  rect(mx, my, mw, mh, 14);

  noStroke();
  fill(THEME.textBrown);
  textFont('Quicksand');
  textStyle(BOLD);
  textSize(24);
  textAlign(CENTER, TOP);
  text(t('duo_invite_popup_title'), mx + mw / 2, my + 24);

  fill(THEME.textMauve);
  textStyle(NORMAL);
  textSize(17);
  text(t('duo_invite_popup_body', { name: inv.fromName || 'Player' }), mx + mw / 2, my + 68);

  fill(THEME.textBrown);
  textStyle(BOLD);
  textSize(14);
  text(t('duo_invite_expires', { sec: secsLeft }), mx + mw / 2, my + 106);

  drawPinkButton(mx + 44, my + mh - 68, 168, 44, t('duo_accept'), {
    fillColor: THEME.buttonHover,
    hoverColor: '#FFFFFF',
    borderColor: THEME.textBrown,
    borderWeight: 1.8,
    textColor: THEME.textBrown,
    textSizeVal: 19,
    radius: 10
  });

  drawPinkButton(mx + mw - 212, my + mh - 68, 168, 44, t('duo_decline'), {
    fillColor: '#FADDE2',
    borderColor: '#C97A8B',
    borderWeight: 1.5,
    textColor: '#8B3A4B',
    textSizeVal: 19,
    radius: 10
  });
  pop();
}

function mousePressed() {
  if (typeof MusicPlayer !== 'undefined') {
    MusicPlayer.unlock();
  }
  const vm = getVirtualMouse();

  if (
    GameState.incomingInvite &&
    GameState.screen !== SCREENS.WORKDAY &&
    GameState.screen !== SCREENS.WELCOME
  ) {
    const mw = 460;
    const mh = 230;
    const mx = (GameState.BASE_W - mw) / 2;
    const my = (GameState.BASE_H - mh) / 2;
    if (isPointInRect(vm.x, vm.y, mx + 44, my + mh - 68, 168, 44)) {
      MusicPlayer.playClick();
      FirebaseService.acceptInvitation();
      return;
    }
    if (isPointInRect(vm.x, vm.y, mx + mw - 212, my + mh - 68, 168, 44)) {
      MusicPlayer.playClick();
      FirebaseService.declineInvitation(false);
      return;
    }
    return;
  }

  switch (GameState.screen) {
    case SCREENS.WELCOME:
      WelcomeScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.DASHBOARD:
      DashboardScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.MENU:
      MenuScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.SHOP:
    case SCREENS.UPGRADE:
      ShopModalsScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.LEADERBOARD:
      LeaderboardScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.DUO:
      DuoScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.WORKDAY:
      WorkdayScreen.handleMousePressed(vm.x, vm.y);
      break;
    case SCREENS.DAY_SUMMARY:
      DaySummaryScreen.handleMousePressed(vm.x, vm.y);
      break;
  }
}

function mouseDragged() {
  const vm = getVirtualMouse();
  if (GameState.screen === SCREENS.DASHBOARD) {
    DashboardScreen.handleMouseDragged(vm.x, vm.y);
  } else if (GameState.screen === SCREENS.MENU) {
    MenuScreen.handleMouseDragged(vm.x, vm.y);
  } else if (GameState.screen === SCREENS.WORKDAY) {
    WorkdayScreen.handleMouseDragged(vm.x, vm.y);
  }
}

function mouseReleased() {
  const vm = getVirtualMouse();
  if (GameState.screen === SCREENS.DASHBOARD) {
    DashboardScreen.handleMouseReleased();
  } else if (GameState.screen === SCREENS.MENU) {
    MenuScreen.handleMouseReleased();
  } else if (GameState.screen === SCREENS.WORKDAY) {
    WorkdayScreen.handleMouseReleased(vm.x, vm.y);
  }
}

function mouseWheel(event) {
  const vm = getVirtualMouse();
  if (GameState.screen === SCREENS.DASHBOARD) {
    DashboardScreen.handleWheel(event.delta, vm.x, vm.y);
    return false;
  } else if (GameState.screen === SCREENS.MENU) {
    MenuScreen.handleWheel(event.delta, vm.x, vm.y);
    return false;
  }
}
