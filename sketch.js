// Main p5.js entry point & screen router for BobaLand

function setup() {
  const canvas = createCanvas(GameState.BASE_W, GameState.BASE_H);
  canvas.parent('game-container');
  loadPlayerSession();
  updateViewport();
}

function windowResized() {
  updateViewport();
  WelcomeScreen.syncInputsPosition();
}

function draw() {
  cursor(ARROW);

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
    case SCREENS.TOPPINGS:
      ShopModalsScreen.drawToppings();
      break;
    case SCREENS.UPGRADE:
      ShopModalsScreen.drawUpgrade();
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

  drawToast();
  pop();
}

function mousePressed() {
  const vm = getVirtualMouse();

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
    case SCREENS.TOPPINGS:
    case SCREENS.UPGRADE:
      ShopModalsScreen.handleMousePressed(vm.x, vm.y);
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
  } else if (GameState.screen === SCREENS.WORKDAY) {
    WorkdayScreen.handleMouseDragged(vm.x, vm.y);
  }
}

function mouseReleased() {
  const vm = getVirtualMouse();
  if (GameState.screen === SCREENS.DASHBOARD) {
    DashboardScreen.handleMouseReleased();
  } else if (GameState.screen === SCREENS.WORKDAY) {
    WorkdayScreen.handleMouseReleased(vm.x, vm.y);
  }
}

function mouseWheel(event) {
  const vm = getVirtualMouse();
  if (GameState.screen === SCREENS.DASHBOARD) {
    DashboardScreen.handleWheel(event.delta, vm.x, vm.y);
    return false;
  }
}
