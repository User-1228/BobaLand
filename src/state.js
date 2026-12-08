// Central game state & per-user local account persistence for BobaLand

const SCREENS = {
  WELCOME: 'welcome',
  DASHBOARD: 'dashboard',
  MENU: 'menu',
  SHOP: 'shop',
  UPGRADE: 'upgrade',
  LEADERBOARD: 'leaderboard',
  DUO: 'duo',
  WORKDAY: 'workday',
  DAY_SUMMARY: 'day_summary'
};

const SUGAR_LEVELS = [
  'No Sugar (0%)',
  '30% Sugar',
  '50% Sugar',
  '70% Sugar',
  '100% Sugar'
];

const ICE_LEVELS = ['No Ice', 'Less Ice', 'Normal Ice', 'Extra Ice'];

const ACCOUNTS_STORAGE_KEY = 'bobaland_accounts_v1';
const LAST_USER_STORAGE_KEY = 'bobaland_last_user_v1';

const GameState = {
  screen: SCREENS.WELCOME,
  BASE_W: 1280,
  BASE_H: 720,

  currentAccountKey: null,
  currentUid: null,

  player: {
    name: 'PlayerName',
    coins: 120,
    gems: 15,
    day: 1
  },

  // Manually purchased / starter drink IDs
  unlockedDrinks: [],
  welcomeTutorialSeen: true,

  authModal: null,
  authError: '',
  authLoading: false,

  duo: {
    roomCode: null,
    hostUid: null,
    isHost: false,
    status: 'idle',
    players: {},
    roles: {}
  },
  onlinePlayers: [],
  incomingInvite: null,

  // Dashboard state
  uiHidden: false,
  settingsModal: false,
  confirmReset: false,
  preOrderScroll: 0,
  preOrderSpawnTimer: 0,
  toastMessage: '',
  toastTimer: 0,

  dashboardTransition: {
    active: false,
    progress: 0,
    mode: 'day',
    preOrder: null
  },

  workday: {
    mode: 'day',
    activePreOrderId: null,
    paused: false,
    pausedBy: null,
    pausedByName: '',
    duoStarted: false,
    readyPlayers: {},
    duoPlayerUpgrades: {},
    confirmExit: false,
    timeRemaining: 120,
    startFlashTimer: 0,
    dayCompleted: false,
    dailyCoins: 0,
    dailyGems: 0,
    ordersCompleted: 0,
    ordersCorrect: 0,
    currentCustomer: null,
    orderSubmitted: false,
    lastMistakes: 0,
    customerAnim: { phase: 'present', offsetX: 0 },
    activePopup: null, // null | 'cup' | 'ice' | 'sugar'
    feedback: null,
    // Independent timed preparation state for every individual station
    prep: {},
    drink: {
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
    }
  },

  selectedCategory: 'Milk Tea',
  selectedDrink: null,
  pendingUnlockDrink: null,
  selectedShopCategory: 'Themes',
  selectedUpgradeCategory: 'Topping Preparation',
  pendingShopItem: null,
  pendingShopCategory: null,
  pendingUpgrade: null,
  ownedThemes: ['original_pink'],
  equippedTheme: 'original_pink',
  ownedDecorations: [],
  equippedDecorations: [],

  unlockedToppings: ['pearls', 'pudding', 'coconut_jelly', 'grass_jelly'],
  upgrades: {},

  preOrders: []
};

function normalizeToppingName(name) {
  if (name === 'Tapioca Pearls') return 'Pearls';
  if (name === 'Egg Pudding') return 'Pudding';
  return name;
}

function normalizeSugarLabel(s) {
  if (!s) return '50% Sugar';
  if (s === '0%') return 'No Sugar (0%)';
  if (s === '30%') return '30% Sugar';
  if (s === '50%') return '50% Sugar';
  if (s === '70%') return '70% Sugar';
  if (s === '100%') return '100% Sugar';
  return s;
}

function getStarterDrinkIds() {
  if (typeof DRINKS_DATA === 'undefined') return ['classical_pearl_milk_tea'];
  const ids = [];
  for (const cat of Object.keys(DRINKS_DATA)) {
    for (const d of DRINKS_DATA[cat]) {
      if (d.starter) ids.push(d.id);
    }
  }
  return ids;
}

function getUnlockedDrinksList(unlockedIds = GameState.unlockedDrinks) {
  if (typeof DRINKS_DATA === 'undefined') return [];
  const set = new Set(unlockedIds && unlockedIds.length ? unlockedIds : getStarterDrinkIds());
  const list = [];
  for (const cat of Object.keys(DRINKS_DATA)) {
    for (const d of DRINKS_DATA[cat]) {
      if (set.has(d.id)) {
        list.push(d);
      }
    }
  }
  return list;
}

function isDrinkUnlocked(drinkId) {
  return GameState.unlockedDrinks.includes(drinkId);
}

function purchaseDrink(drink) {
  if (!drink || isDrinkUnlocked(drink.id)) return false;
  const cost = drink.unlockCost || 0;
  if (GameState.player.coins < cost) {
    showToast(t('not_enough_coins'));
    return false;
  }
  GameState.player.coins -= cost;
  GameState.unlockedDrinks.push(drink.id);
  savePlayerSession();
  showToast(t('unlocked_toast', { name: tData(drink.name) }));
  return true;
}

function isShopItemOwned(category, itemId) {
  if (category === 'Themes') return GameState.ownedThemes.includes(itemId);
  if (category === 'Decorations') return GameState.ownedDecorations.includes(itemId);
  return false;
}

function isShopItemEquipped(category, itemId) {
  if (category === 'Themes') return GameState.equippedTheme === itemId;
  if (category === 'Decorations') return GameState.equippedDecorations.includes(itemId);
  return false;
}

function purchaseShopItem(category, item) {
  if (!item) return false;
  if (isShopItemOwned(category, item.id)) return true;
  const cost = item.price || 0;
  if (GameState.player.gems < cost) {
    showToast(t('shop_need_gems', { price: cost }));
    return false;
  }
  GameState.player.gems -= cost;
  if (category === 'Themes') GameState.ownedThemes.push(item.id);
  else if (category === 'Decorations') GameState.ownedDecorations.push(item.id);

  savePlayerSession();
  showToast(t('shop_purchased', { name: tData(item.name) }));
  return true;
}

function equipShopItem(category, item) {
  if (!item || !isShopItemOwned(category, item.id)) return false;

  if (category === 'Themes') {
    GameState.equippedTheme = item.id;
    if (typeof applyEquippedTheme === 'function') applyEquippedTheme(item.id);
    showToast(t('shop_equipped_toast', { name: tData(item.name) }));
  } else if (category === 'Decorations') {
    const idx = GameState.equippedDecorations.indexOf(item.id);
    if (idx >= 0) {
      GameState.equippedDecorations.splice(idx, 1);
      showToast(t('shop_unequipped_toast', { name: tData(item.name) }));
    } else {
      GameState.equippedDecorations.push(item.id);
      showToast(t('shop_equipped_toast', { name: tData(item.name) }));
    }
    if (typeof DashboardScreen !== 'undefined') DashboardScreen.radialBlurCanvas = null;
  }
  savePlayerSession();
  return true;
}

function purchaseTheme(item) {
  return purchaseShopItem('Themes', item);
}

function equipTheme(themeId, themeName) {
  return equipShopItem('Themes', { id: themeId, name: themeName });
}

let _nextPreOrderId = Date.now() % 100000;

function generatePreOrder(
  unlockedIds = GameState.unlockedDrinks,
  unlockedToppingIds = GameState.unlockedToppings
) {
  const drinks = getUnlockedDrinksList(unlockedIds);
  if (drinks.length === 0) return null;

  const chosen = drinks[Math.floor(Math.random() * drinks.length)];
  const names = ['Mia', 'Leo', 'Chloe', 'Noah', 'Zoe', 'Aria', 'Kai', 'Luna'];
  const customer = names[Math.floor(Math.random() * names.length)];
  const charIdx = Math.floor(Math.random() * 3);

  const supportsWarm = chosen.temp && chosen.temp.includes('Warm');
  const supportsCold = !chosen.temp || chosen.temp.includes('Cold');
  const temp = supportsWarm && (!supportsCold || Math.random() < 0.4) ? 'Warm' : 'Cold';

  const sizes = ['Regular', 'Large'];
  const size = sizes[Math.floor(Math.random() * sizes.length)];
  const sugar = SUGAR_LEVELS[Math.floor(Math.random() * SUGAR_LEVELS.length)];
  const ice = temp === 'Warm' ? 'No Ice' : ICE_LEVELS[Math.floor(Math.random() * ICE_LEVELS.length)];

  const availableToppings =
    typeof TOPPINGS_DATA !== 'undefined'
      ? TOPPINGS_DATA.filter((t) => unlockedToppingIds.includes(t.id))
      : [];
  const toppings = [];
  if (chosen.topping && chosen.topping !== 'None') {
    const match = availableToppings.find((t) => t.name === normalizeToppingName(chosen.topping));
    if (match) toppings.push(match.name);
  }

  _nextPreOrderId += 1;
  return {
    id: _nextPreOrderId,
    customer,
    drinkName: temp === 'Warm' ? `Warm ${chosen.name}` : chosen.name,
    teaBase: chosen.teaBase,
    milk: Boolean(chosen.milk),
    syrup: Boolean(chosen.syrup),
    fruit: chosen.fruit || 'None',
    temp,
    size,
    sugar,
    ice,
    toppings,
    reward: chosen.price + 4,
    characterIdx: charIdx,
    note: `${temp} • ${size} • ${sugar}`
  };
}

function buildDefaultUpgrades() {
  const map = {};
  if (typeof UPGRADES_DATA !== 'undefined') {
    for (const u of UPGRADES_DATA) {
      map[u.id] = 1;
    }
  }
  return map;
}

function createFreshProfile(name) {
  const defaultToppings = ['pearls', 'pudding', 'coconut_jelly', 'grass_jelly'];
  const starterDrinks = getStarterDrinkIds();
  const preOrders = [];
  for (let i = 0; i < 5; i++) {
    const po = generatePreOrder(starterDrinks, defaultToppings);
    if (po) preOrders.push(po);
  }
  return {
    player: {
      name,
      coins: 120,
      gems: 15,
      day: 1
    },
    unlockedDrinks: starterDrinks,
    unlockedToppings: [...defaultToppings],
    ownedThemes: ['original_pink'],
    equippedTheme: 'original_pink',
    ownedDecorations: [],
    equippedDecorations: [],
    upgrades: buildDefaultUpgrades(),
    preOrders,
    welcomeTutorialSeen: false
  };
}

function applyProfileToState(profile, accountKey) {
  GameState.currentAccountKey = accountKey;
  const p = profile.player || {};
  GameState.player = {
    name: p.name || 'PlayerName',
    coins: typeof p.coins === 'number' ? p.coins : 120,
    gems: typeof p.gems === 'number' ? p.gems : 15,
    day: typeof p.day === 'number' ? p.day : 1
  };

  const starters = getStarterDrinkIds();
  const savedUnlocked = Array.isArray(profile.unlockedDrinks) ? profile.unlockedDrinks : [];
  GameState.unlockedDrinks = Array.from(new Set([...starters, ...savedUnlocked]));

  GameState.unlockedToppings = [...(profile.unlockedToppings || ['pearls', 'pudding', 'coconut_jelly', 'grass_jelly'])];
  const savedThemes = Array.isArray(profile.ownedThemes) ? profile.ownedThemes : [];
  GameState.ownedThemes = Array.from(new Set(['original_pink', ...savedThemes]));
  GameState.equippedTheme = GameState.ownedThemes.includes(profile.equippedTheme)
    ? profile.equippedTheme
    : 'original_pink';

  const savedDeco = Array.isArray(profile.ownedDecorations)
    ? profile.ownedDecorations
    : Array.isArray(profile.ownedFurniture)
    ? profile.ownedFurniture
    : [];
  GameState.ownedDecorations = [...savedDeco];

  const savedEqDeco = Array.isArray(profile.equippedDecorations)
    ? profile.equippedDecorations
    : Array.isArray(profile.equippedFurniture)
    ? profile.equippedFurniture
    : [];
  GameState.equippedDecorations = savedEqDeco.filter((id) => GameState.ownedDecorations.includes(id));

  GameState.pendingShopItem = null;
  GameState.pendingShopCategory = null;
  if (typeof applyEquippedTheme === 'function') {
    applyEquippedTheme(GameState.equippedTheme);
  }
  const savedUpg = profile.upgrades || {};
  const defaults = buildDefaultUpgrades();
  // Preserve old upgrade progress by mapping legacy keys if present
  if (savedUpg.tea_dispenser && !savedUpg.tea_black) {
    defaults.tea_black = savedUpg.tea_dispenser;
    defaults.tea_green = savedUpg.tea_dispenser;
    defaults.tea_oolong = savedUpg.tea_dispenser;
    defaults.tea_jasmine = savedUpg.tea_dispenser;
  }
  if (savedUpg.fruit_cutter && !savedUpg.fruit_strawberry) {
    defaults.fruit_strawberry = savedUpg.fruit_cutter;
    defaults.fruit_mango = savedUpg.fruit_cutter;
    defaults.fruit_peach = savedUpg.fruit_cutter;
    defaults.fruit_lemon = savedUpg.fruit_cutter;
  }
  if (savedUpg.topping_cooker && !savedUpg.top_pearls) {
    defaults.top_pearls = savedUpg.topping_cooker;
    defaults.top_pudding = savedUpg.topping_cooker;
    defaults.top_coconut_jelly = savedUpg.topping_cooker;
    defaults.top_grass_jelly = savedUpg.topping_cooker;
    defaults.top_crystal_boba = savedUpg.topping_cooker;
    defaults.top_cheese_foam = savedUpg.topping_cooker;
  }
  GameState.upgrades = { ...defaults, ...savedUpg };
  GameState.preOrders = (profile.preOrders || []).map((po) => ({
    ...po,
    temp: po.temp || 'Cold',
    sugar: normalizeSugarLabel(po.sugar),
    toppings: (po.toppings || []).map(normalizeToppingName)
  }));
  GameState.preOrderScroll = 0;
  GameState.preOrderSpawnTimer = 0;
  GameState.settingsModal = false;
  GameState.confirmReset = false;
  GameState.pendingUnlockDrink = null;
  GameState.welcomeTutorialSeen =
    profile.welcomeTutorialSeen === undefined ? true : Boolean(profile.welcomeTutorialSeen);
}

function readAccountsMap() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function writeAccountsMap(map) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(map));
  } catch (e) {}
}

function signUpAccount(username, password) {
  const key = username.trim().toLowerCase();
  const accounts = readAccountsMap();
  if (accounts[key]) {
    return { ok: false, error: 'Username already exists! Please Log In.' };
  }
  const fresh = createFreshProfile(username.trim());
  accounts[key] = { password, ...fresh };
  writeAccountsMap(accounts);
  try {
    localStorage.setItem(LAST_USER_STORAGE_KEY, key);
  } catch (e) {}
  applyProfileToState(fresh, key);
  return { ok: true };
}

function logInAccount(username, password) {
  const key = username.trim().toLowerCase();
  const accounts = readAccountsMap();
  const acct = accounts[key];
  if (!acct) {
    return { ok: false, error: 'Account not found! Please Sign Up first.' };
  }
  if (acct.password !== password) {
    return { ok: false, error: 'Incorrect password!' };
  }
  try {
    localStorage.setItem(LAST_USER_STORAGE_KEY, key);
  } catch (e) {}
  applyProfileToState(acct, key);
  return { ok: true };
}

function resetCurrentPlayerProgress() {
  const name = GameState.player.name || 'PlayerName';
  const key = GameState.currentAccountKey || name.toLowerCase();
  const accounts = readAccountsMap();
  const existingPassword = accounts[key] ? accounts[key].password : '';
  const fresh = createFreshProfile(name);
  accounts[key] = { password: existingPassword, ...fresh };
  writeAccountsMap(accounts);
  applyProfileToState(fresh, key);
  if (typeof FirebaseService !== 'undefined' && GameState.currentUid) {
    FirebaseService.saveProfileToCloud();
    FirebaseService.syncLeaderboardEntry();
  }
}

function savePlayerSession(skipCloud = false) {
  if (!GameState.currentAccountKey) return;
  const accounts = readAccountsMap();
  const existing = accounts[GameState.currentAccountKey] || {};
  accounts[GameState.currentAccountKey] = {
    password: existing.password || '',
    player: { ...GameState.player },
    unlockedDrinks: [...GameState.unlockedDrinks],
    unlockedToppings: [...GameState.unlockedToppings],
    ownedThemes: [...GameState.ownedThemes],
    equippedTheme: GameState.equippedTheme,
    ownedDecorations: [...GameState.ownedDecorations],
    equippedDecorations: [...GameState.equippedDecorations],
    upgrades: { ...GameState.upgrades },
    preOrders: GameState.preOrders.map((po) => ({ ...po, toppings: [...po.toppings] })),
    welcomeTutorialSeen: Boolean(GameState.welcomeTutorialSeen)
  };
  writeAccountsMap(accounts);
  if (!skipCloud && typeof FirebaseService !== 'undefined' && GameState.currentUid) {
    FirebaseService.saveProfileToCloud();
  }
}

function loadPlayerSession() {
  if (GameState.unlockedDrinks.length === 0) {
    GameState.unlockedDrinks = getStarterDrinkIds();
  }
  if (!GameState.upgrades || Object.keys(GameState.upgrades).length === 0) {
    GameState.upgrades = buildDefaultUpgrades();
  }
  if (typeof applyEquippedTheme === 'function') {
    applyEquippedTheme(GameState.equippedTheme);
  }
}

function showToast(msg, durationFrames = 140) {
  GameState.toastMessage = msg;
  GameState.toastTimer = durationFrames;
}
