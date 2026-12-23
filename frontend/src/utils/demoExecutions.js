export const demoExecutions = [
  {
    id: 'demo-tool-001',

    name: 'get_profile',

    description: 'Retrieve user preferences',

    status: 'success',

    duration_ms: 42,

    arguments: {},

    result: {
      diet: 'veg',
      allergens: ['peanut'],
      budget: 500,
      city: 'Bengaluru',
    },
  },

  {
    id: 'demo-tool-002',

    name: 'search_dishes',

    description: 'Discover matching food options',

    status: 'success',

    duration_ms: 128,

    arguments: {
      query: 'vegetarian meals',
      max_price: 300,
    },

    result: {
      results_count: 3,
      status: 'success',
    },
  },

  {
    id: 'demo-tool-003',

    name: 'check_safety',

    description: 'Validate dietary compatibility',

    status: 'success',

    duration_ms: 35,

    arguments: {
      diet: 'veg',
      allergens: ['peanut'],
    },

    result: {
      passed: 1,
      blocked: 1,
      unverified: 1,
    },
  },
]