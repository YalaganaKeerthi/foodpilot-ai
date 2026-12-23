export const demoDishes = [
  {
    dish_id: 'D2114',
    name: 'Mysore Masala Dosa (Regular)',
    restaurant_id: 'R085',
    restaurant_name: 'Sweet Corner 85',
    price: 272,
    veg_type: 'veg',
    allergens: [],
    eta_minutes: 20,
    image_url: null,

    safety: {
      allowed: true,
      reasons: [],
    },
  },

  {
    dish_id: 'DEMO002',
    name: 'Peanut Chutney Dosa',
    restaurant_name: 'Demo Kitchen',
    price: 220,
    veg_type: 'veg',
    allergens: ['peanut'],
    eta_minutes: 25,
    image_url: null,

    safety: {
      allowed: false,
      reasons: [
        'Contains peanut, which conflicts with your allergen profile.',
      ],
    },
  },

  {
    dish_id: 'DEMO003',
    name: 'Paneer Butter Masala',
    restaurant_name: 'Demo Kitchen',
    price: 320,
    veg_type: 'veg',
    allergens: ['milk'],
    eta_minutes: 35,
    image_url: null,

    safety: null,
  },
]