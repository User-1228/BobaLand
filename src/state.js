// Central game state & per-user local account persistence for BobaLand Prototype

const SCREENS = {
  WELCOME: 'welcome',
  DASHBOARD: 'dashboard',
  MENU: 'menu',
  TOPPINGS: 'toppings',
  UPGRADE: 'upgrade',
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

  player: {
    name: 'PlayerName',
    level: 1,
    xp: 0,
    coins: 120,
    gems: 15,
    day: 1
  },

  unlockedDrinks: [],

  authModal: null,
  authError: '',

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
    timeRemaining: 120,
    dailyCoins: 0,
    ordersCompleted: 0,
    ordersCorrect: 0,
    currentCustomer: null,
    orderSubmitted: false,
    lastMistakes: 0,
    customerAnim: { phase: 'present', offsetX: 0 },
    activePopup: null, // null | 'cup' | 'ice' | 'sugar'
    feedback: null,
    drink: {
      temp: null,
      size: null,
      teaBase: null,
      fruit: 'None',
      sugar: null,
      ice: null,
      toppings: [],
      hasStraw: false
    }
  },

  selectedCategory: 'Milk Tea',
  selectedDrink: null,

  unlockedToppings: ['pearls', 'pudding', 'coconut_jelly', 'grass_jelly'],
  upgrades: {
    tea_dispenser: 1,
    ice_maker: 1,
    cup_sealer: 1
  },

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

function getUnlockedDrinksForLevel(lvl = GameState.player.level || 1) {
  if (typeof DRINKS_DATA === 'undefined') return [];
  const list = [];
  for (const cat of Object.keys(DRINKS_DATA)) {
    for (const d of DRINKS_DATA[cat]) {
      if ((d.unlockLevel || 1) <= lvl) {
        list.push(d);
      }
    }
  }
  return list;
}

function syncUnlockedDrinks() {
  GameState.unlockedDrinks = getUnlockedDrinksForLevel(GameState.player.level).map((d) => d.id);
}

let _nextPreOrderId = Date.now() % 100000;

function generatePreOrder(level = GameState.player.level, unlockedToppingIds = GameState.unlockedToppings) {
  const drinks = getUnlockedDrinksForLevel(level);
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
    drinkName: chosen.name,
    teaBase: chosen.teaBase,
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

function createFreshProfile(name) {
  const defaultToppings = ['pearls', 'pudding', 'coconut_jelly', 'grass_jelly'];
  const preOrders = [];
  for (let i = 0; i < 5; i++) {
    const po = generatePreOrder(1, defaultToppings);
    if (po) preOrders.push(po);
  }
  return {
    player: {
      name,
      level: 1,
      xp: 0,
      coins: 120,
      gems: 15,
      day: 1
    },
    unlockedToppings: [...defaultToppings],
    upgrades: {
      tea_dispenser: 1,
      ice_maker: 1,
      cup_sealer: 1
    },
    preOrders
  };
}

function applyProfileToState(profile, accountKey) {
  GameState.currentAccountKey = accountKey;
  GameState.player = { ...profile.player };
  GameState.unlockedToppings = [...(profile.unlockedToppings || ['pearls', 'pudding', 'coconut_jelly', 'grass_jelly'])];
  GameState.upgrades = { tea_dispenser: 1, ice_maker: 1, cup_sealer: 1, ...(profile.upgrades || {}) };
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
  syncUnlockedDrinks();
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
  } catch (e) {
    // Ignore storage quota errors
  }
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
}

function savePlayerSession() {
  if (!GameState.currentAccountKey) return;
  syncUnlockedDrinks();
  const accounts = readAccountsMap();
  const existing = accounts[GameState.currentAccountKey] || {};
  accounts[GameState.currentAccountKey] = {
    password: existing.password || '',
    player: { ...GameState.player },
    unlockedToppings: [...GameState.unlockedToppings],
    upgrades: { ...GameState.upgrades },
    preOrders: GameState.preOrders.map((po) => ({ ...po, toppings: [...po.toppings] }))
  };
  writeAccountsMap(accounts);
}

function loadPlayerSession() {
  syncUnlockedDrinks();
}

function awardOrderXP(amount = 25) {
  GameState.player.xp = (GameState.player.xp || 0) + amount;
  const newLevel = GameState.player.xp >= 125 ? 3 : GameState.player.xp >= 50 ? 2 : 1;
  if (newLevel > GameState.player.level) {
    GameState.player.level = newLevel;
    syncUnlockedDrinks();
    showToast(`Level Up! Lv.${newLevel} — New drinks unlocked in Menu!`, 200);
  }
}

function showToast(msg, durationFrames = 140) {
  GameState.toastMessage = msg;
  GameState.toastTimer = durationFrames;
}
