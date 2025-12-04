# SUJA Restaurant - Bolt.new Deployment Guide

## ✅ Ready to Publish on Bolt.new!

Your project is fully configured for bolt.new deployment.

## How to Publish

### Step 1: Set Environment Variables
In your bolt.new project settings, add:
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Step 2: Click "Publish"
- Click the **Publish** button (top right in bolt.new)
- Bolt.new builds and deploys automatically
- Your site goes live in seconds!

### Step 3: Get Your URL
- Bolt.new provides a unique URL
- Format: `https://your-project.bolt.new`
- Share and test!

## What's Included

All features work on bolt.new:
- ✅ Restaurant menu with filters
- ✅ Shopping cart and checkout
- ✅ Admin panel (`/admin`)
- ✅ Kitchen panel (`/kitchen`)
- ✅ Caisse/Cashier panel (`/caisse`)
- ✅ Livreur/Delivery panel (`/livreur`)
- ✅ Real-time order updates
- ✅ User authentication
- ✅ Multi-language support (EN/FR/NL)

## Technical Details

**Static Export**: Your app is a pure static site
- No server-side rendering needed
- All pages pre-built as HTML
- Fast loading times

**Direct Supabase Connection**:
- Client connects directly to Supabase
- Real-time updates via WebSockets
- Secure with Row Level Security

**Architecture**:
```
Browser → Supabase Database
   ↑
   └── Real-time subscriptions
```

## Testing After Deployment

Test these features:
1. ✅ Home page loads menu
2. ✅ Add items to cart
3. ✅ Checkout process works
4. ✅ Login at `/login`
5. ✅ Admin panel shows orders
6. ✅ Kitchen panel updates in real-time
7. ✅ Language switching works
8. ✅ Mobile responsive design

## Troubleshooting

### Menu Doesn't Load
- Check browser console for errors
- Verify `NEXT_PUBLIC_SUPABASE_URL` is correct
- Test Supabase connection at app.supabase.com

### Login Issues
- Verify `NEXT_PUBLIC_SUPABASE_ANON_KEY` is correct
- Check users table has test data
- Review RLS policies in Supabase

### Real-time Not Working
- Enable Realtime on tables in Supabase
- Check browser WebSocket support
- Verify RLS policies allow subscriptions

### 404 Errors
- All routes are pre-built
- Check URL spelling
- Ensure you're using trailing slashes

## Updating Your Site

To push updates:
1. Make changes in bolt.new editor
2. Click "Publish" again
3. Changes go live immediately

## Performance

**Optimized for Speed**:
- Static HTML pages
- CDN distribution
- Optimized bundles
- Lazy-loaded components

**Bundle Sizes**:
- Home page: ~189 KB First Load JS
- Admin panel: ~169 KB First Load JS
- Kitchen/Caisse: ~198-200 KB First Load JS

## Security

**Client-side Security Model**:
- Row Level Security (RLS) in Supabase
- Anon key is public (by design)
- User authentication via Supabase Auth
- All authorization at database level

**Protected Data**:
- Users see only their data
- Kitchen sees pending orders
- Admins have full access
- Enforced by database policies

## Configuration Files

Key files for deployment:
- `next.config.js` - Export configuration
- `.env` - Environment variables (local)
- `lib/supabase.ts` - Database client

## What Changed for Bolt.new

**Removed**:
- ❌ `/api` routes (not needed)
- ❌ Server-side functions
- ❌ Netlify configuration

**Added**:
- ✅ Static export mode
- ✅ Client-side data fetching
- ✅ Direct Supabase connections

## Finding Supabase Credentials

1. Go to [app.supabase.com](https://app.supabase.com)
2. Select your project
3. Settings → API
4. Copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Support

**Need Help?**
- Bolt.new: Check bolt.new documentation
- Supabase: Visit supabase.com/docs
- Next.js: Check nextjs.org/docs

## Ready to Go!

Your SUJA restaurant website is ready to publish on bolt.new. Just click **Publish** and you're live! 🚀

**No additional setup required** - everything is configured and tested.
