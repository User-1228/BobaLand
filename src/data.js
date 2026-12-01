// Menu categories, sample drinks, toppings, and upgrade data for BobaLand

const MENU_CATEGORIES = [
  'Milk Tea',
  'Fruit Tea',
  'Fresh Tea',
  'Seasonal Drinks',
  'Specialty Drinks'
];

const DRINKS_DATA = {
  'Milk Tea': [
    {
      id: 'classical_pearl_milk_tea',
      name: 'Classical Pearl Milk Tea',
      unlockLevel: 1,
      teaBase: 'Black Tea',
      milk: true,
      fruit: null,
      topping: 'Pearls',
      temp: 'Cold / Warm',
      price: 18,
      liquidColor: '#E8C5A5',
      description: 'Rich Assam black tea with creamy milk and chewy pearls.'
    },
    {
      id: 'brown_sugar_boba',
      name: 'Brown Sugar Boba Milk',
      unlockLevel: 3,
      teaBase: 'Black Tea',
      milk: true,
      fruit: null,
      topping: 'Pearls',
      temp: 'Cold / Warm',
      price: 22,
      liquidColor: '#DFB48C',
      description: 'Caramelized brown sugar pearls swirled with fresh milk.'
    },
    {
      id: 'taro_milk_tea',
      name: 'Taro Milk Tea',
      unlockLevel: 3,
      teaBase: 'Oolong Tea',
      milk: true,
      fruit: null,
      topping: 'Pearls',
      temp: 'Cold / Warm',
      price: 20,
      liquidColor: '#DFCBE8',
      description: 'Velvety sweet taro blended with light oolong milk tea.'
    },
    {
      id: 'matcha_milk_tea',
      name: 'Matcha Red Bean Milk',
      unlockLevel: 3,
      teaBase: 'Green Tea',
      milk: true,
      fruit: null,
      topping: 'Pudding',
      temp: 'Cold / Warm',
      price: 23,
      liquidColor: '#C5DFB4',
      description: 'Earthy ceremonial matcha paired with creamy pudding.'
    },
    {
      id: 'oolong_milk_tea',
      name: 'Classic Milk Tea',
      unlockLevel: 1,
      teaBase: 'Oolong Tea',
      milk: true,
      fruit: null,
      topping: 'Pudding',
      temp: 'Cold / Warm',
      price: 19,
      liquidColor: '#E4C8AA',
      description: 'Fragrant roasted tea with creamy milk and silky pudding.'
    },
    {
      id: 'jasmine_milk_tea',
      name: 'Jasmine Green Milk Tea',
      unlockLevel: 2,
      teaBase: 'Green Tea',
      milk: true,
      fruit: null,
      topping: 'Coconut Jelly',
      temp: 'Cold',
      price: 18,
      liquidColor: '#E9E2C8',
      description: 'Floral jasmine green tea with bouncy coconut jelly.'
    }
  ],
  'Fruit Tea': [
    {
      id: 'strawberry_fruit_tea',
      name: 'Strawberry Jasmine Tea',
      unlockLevel: 2,
      teaBase: 'Green Tea',
      milk: false,
      fruit: 'Strawberry',
      topping: 'Crystal Boba',
      temp: 'Cold',
      price: 21,
      liquidColor: '#F7B4BE',
      description: 'Fresh crushed strawberries shaken with jasmine green tea.'
    },
    {
      id: 'mango_green_tea',
      name: 'Mango Green Tea',
      unlockLevel: 2,
      teaBase: 'Green Tea',
      milk: false,
      fruit: 'Mango',
      topping: 'Coconut Jelly',
      temp: 'Cold',
      price: 21,
      liquidColor: '#FAD992',
      description: 'Sweet golden mango puree over chilled green tea.'
    },
    {
      id: 'peach_oolong_tea',
      name: 'White Peach Oolong',
      unlockLevel: 2,
      teaBase: 'Oolong Tea',
      milk: false,
      fruit: 'Peach',
      topping: 'Coconut Jelly',
      temp: 'Cold',
      price: 20,
      liquidColor: '#FBC7B6',
      description: 'Juicy white peach infused with crisp oolong tea.'
    },
    {
      id: 'lemon_black_tea',
      name: 'Iced Lemon Black Tea',
      unlockLevel: 2,
      teaBase: 'Black Tea',
      milk: false,
      fruit: 'Lemon',
      topping: 'None',
      temp: 'Cold',
      price: 16,
      liquidColor: '#F2CA85',
      description: 'Zesty fresh lemon slices muddled with brisk black tea.'
    }
  ],
  'Fresh Tea': [
    {
      id: 'pure_oolong',
      name: 'High Mountain Oolong',
      unlockLevel: 2,
      teaBase: 'Oolong Tea',
      milk: false,
      fruit: null,
      topping: 'None',
      temp: 'Cold / Warm',
      price: 15,
      liquidColor: '#EAD4A2',
      description: 'Clean, aromatic brewed oolong tea with zero clutter.'
    },
    {
      id: 'jasmine_green',
      name: 'Pure Jasmine Green Tea',
      unlockLevel: 1,
      teaBase: 'Green Tea',
      milk: false,
      fruit: null,
      topping: 'None',
      temp: 'Cold / Warm',
      price: 14,
      liquidColor: '#E5E8B6',
      description: 'Refreshing floral green tea brewed to order.'
    },
    {
      id: 'assam_black',
      name: 'Classic Assam Black Tea',
      unlockLevel: 1,
      teaBase: 'Black Tea',
      milk: false,
      fruit: null,
      topping: 'None',
      temp: 'Cold / Warm',
      price: 14,
      liquidColor: '#D9A77C',
      description: 'Bold and smooth single-origin black tea.'
    }
  ],
  'Seasonal Drinks': [
    {
      id: 'sakura_strawberry_latte',
      name: 'Sakura Strawberry Latte',
      unlockLevel: 3,
      teaBase: 'Green Tea',
      milk: true,
      fruit: 'Strawberry',
      topping: 'Crystal Boba',
      temp: 'Cold',
      price: 26,
      liquidColor: '#FAD0DC',
      description: 'Limited spring sakura cream layered with strawberry milk.'
    },
    {
      id: 'pumpkin_spice_milk_tea',
      name: 'Cozy Caramel Milk Tea',
      unlockLevel: 3,
      teaBase: 'Black Tea',
      milk: true,
      fruit: null,
      topping: 'Pudding',
      temp: 'Warm',
      price: 24,
      liquidColor: '#E5B88B',
      description: 'Warm spiced caramel milk tea with custard pudding.'
    }
  ],
  'Specialty Drinks': [
    {
      id: 'mango_pomelo_sago',
      name: 'Mango Pomelo Sago',
      unlockLevel: 3,
      teaBase: 'Green Tea',
      milk: true,
      fruit: 'Mango',
      topping: 'Crystal Boba',
      temp: 'Cold',
      price: 26,
      liquidColor: '#FCE09B',
      description: 'Tropical mango coconut cream with sago and pomelo.'
    },
    {
      id: 'cheese_foam_oolong',
      name: 'Cheese Foam Oolong',
      unlockLevel: 3,
      teaBase: 'Oolong Tea',
      milk: false,
      fruit: null,
      topping: 'Cheese Foam',
      temp: 'Cold',
      price: 25,
      liquidColor: '#E5C69A',
      description: 'Roasted oolong topped with rich salted cheese foam.'
    }
  ]
};

const TOPPINGS_DATA = [
  { id: 'pearls', name: 'Pearls', cost: 0, color: '#6E474C', desc: 'Classic chewy black boba pearls.' },
  { id: 'pudding', name: 'Pudding', cost: 0, color: '#F7D988', desc: 'Silky sweet custard pudding.' },
  { id: 'coconut_jelly', name: 'Coconut Jelly', cost: 0, color: '#FFF7F9', desc: 'Light & bouncy nata de coco cubes.' },
  { id: 'grass_jelly', name: 'Grass Jelly', cost: 0, color: '#7D676A', desc: 'Refreshing herbal jelly.' },
  { id: 'crystal_boba', name: 'Crystal Boba', cost: 40, color: '#FCECEF', desc: 'Translucent agar pearls with subtle sweetness.' },
  { id: 'cheese_foam', name: 'Cheese Foam', cost: 65, color: '#FFF3D6', desc: 'Whipped savory-sweet cream cheese cap.' }
];

const UPGRADES_DATA = [
  {
    id: 'tea_dispenser',
    name: 'Fast Tea Dispenser',
    maxLevel: 3,
    baseCost: 50,
    desc: 'Pours tea base faster and increases drink quality tips.'
  },
  {
    id: 'ice_maker',
    name: 'Crystal Ice Maker',
    maxLevel: 3,
    baseCost: 45,
    desc: 'Keeps ice bins stocked for rush-hour orders.'
  },
  {
    id: 'cup_sealer',
    name: 'Cute Cup Sealer',
    maxLevel: 3,
    baseCost: 60,
    desc: 'Seals cups neatly with adorable BobaLand film.'
  }
];
