# Suja Restaurant - Surinamese & Javanese Fine Fusion

A beautiful, production-ready restaurant website with online ordering capabilities.

## Features

### Customer-Facing Features
- **Multi-language support** (French, English, Dutch, Arabic with RTL)
- **Elegant dark-amber design** with smooth animations
- **Full menu system** with 3 main tabs:
  - Petit Déjeuner (Breakfast)
  - Frites Garnies (Loaded Fries)
  - Menu Principal (Main Menu with subtabs)
- **Shopping cart** with persistent storage
- **Checkout flow** with delivery/pickup options
- **Google Maps integration** for location sharing
- **Responsive design** optimized for all devices
- **SEO optimized** with proper metadata

### Technical Stack
- **Next.js 13.5** with App Router
- **React 18** with TypeScript
- **Tailwind CSS** with custom dark-amber theme
- **Supabase** for database (PostgreSQL)
- **shadcn/ui** component library
- **Lucide React** icons

### Database
- Categories (with i18n names)
- Products (with i18n names/descriptions, prices, images)
- Orders (with customer info, delivery type, status)
- Order Items (line items for each order)

## Getting Started

The dev server is already running. Visit the preview URL to see the site.

## Database

The database is fully seeded with:
- 8 categories (Breakfast, Loaded Fries, Starters/Soup, Sandwiches, Mains, Vegetarian/Roti, Drinks, Desserts)
- 30+ products with images, descriptions, and prices in all 4 languages

## Architecture

```
components/
  ├── sections/          # Page sections (Hero, Menu, About, etc.)
  ├── ui/                # Reusable UI components (shadcn)
  ├── Header.tsx         # Navigation with cart
  ├── Footer.tsx         # Footer
  ├── CartSheet.tsx      # Shopping cart drawer
  └── CheckoutDialog.tsx # Checkout form

lib/
  ├── context/           # React context for cart & locale
  ├── i18n/              # Translations and locale management
  └── supabase.ts        # Database client and types

app/
  ├── layout.tsx         # Root layout with providers
  └── page.tsx           # Homepage
```

## Key Features Implemented

✅ Database schema with RLS policies
✅ Complete menu system with categories
✅ Shopping cart with localStorage persistence
✅ Multi-language support (FR/EN/NL/AR)
✅ Checkout flow with order creation
✅ Responsive design with animations
✅ SEO metadata
✅ Dark-amber luxury theme

## Future Enhancements (Not Included)

- Admin dashboard for order management
- WhatsApp integration for order confirmations
- Kitchen/courier panels
- Payment processing
- Real-time order status updates
- Image uploads

## License

© 2024 Suja Restaurant. All rights reserved.
