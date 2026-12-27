import {
  LayoutDashboard,
  Sparkles,
  Utensils,
  ShieldCheck,
  ShoppingCart,
  Package,
  Terminal,
  Settings,
  UserRound,
} from 'lucide-react'

export const navigationGroups = [
  {
    title: 'Workspace',
    items: [
      {
        label: 'Dashboard',
        path: '/',
        icon: LayoutDashboard,
      },
      {
        label: 'Twiggy Genie',
        path: '/genie',
        icon: Sparkles,
      },
      {
        label: 'Explore Food',
        path: '/explore',
        icon: Utensils,
      },
      {
        label: 'SafePlate',
        path: '/safeplate',
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: 'Orders',
    items: [
      {
        label: 'My Cart',
        path: '/cart',
        icon: ShoppingCart,
      },
      {
        label: 'My Orders',
        path: '/orders',
        icon: Package,
      },
    ],
  },
  {
    title: 'System',
    items: [
      {
        label: 'MCP Console',
        path: '/mcp',
        icon: Terminal,
      },
      {
        label: 'My Profile',
        path: '/preferences',
        icon: UserRound,
      },
      {
        label: 'Settings',
        path: '/settings',
        icon: Settings,
      },
    ],
  },
]