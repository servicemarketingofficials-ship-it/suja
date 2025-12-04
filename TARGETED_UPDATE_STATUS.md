# 🔧 Targeted Update - Status Report

## ✅ Geïmplementeerd (Completed)

### 1. Persistente Sidebar Componenten ✅
**Files Created:**
- `/components/AdminSidebar.tsx` - Sidebar met 9 navigatie items
- `/components/CaisseSidebar.tsx` - Sidebar met 5 navigatie items

**Features:**
- ✅ Sticky sidebar (280px breed)
- ✅ Active route highlighting (gouden accent)
- ✅ Aria-current="page" voor toegankelijkheid
- ✅ Keyboard focus states
- ✅ Hover effects
- ✅ Icon + label voor elk menu item
- ✅ Responsive (hidden op < 1024px)

**Admin Navigatie:**
1. Dashboard
2. Orders
3. Products
4. Users & Roles
5. Couriers
6. Social
7. Gallery
8. SEO/Settings
9. Cleanup/Backups

**Caisse Navigatie:**
1. Orders (Live)
2. Tickets/Print
3. Couriers (Forward)
4. Reports
5. Settings

---

### 2. Complete i18n Systeem ✅
**File Created:**
- `/lib/i18n/panel-translations.ts` - Volledige panel vertalingen

**Talen:** FR, EN, NL, AR (4 talen)

**Vertaalde Secties:**
- ✅ Sidebar labels
- ✅ Status names (EN_ATTENTE, EN_PREPARATION, etc.)
- ✅ Action buttons (startPreparation, readyToSend, etc.)
- ✅ Cancellation reasons + dialog
- ✅ Filters (status, date, type, search)
- ✅ KPI labels (orders, revenue, cancellations, wait time)
- ✅ Print ticket text (all fields)
- ✅ WhatsApp message templates:
  - Customer: preparing, out for delivery
  - Courier: full assignment message
- ✅ Common UI strings (save, cancel, loading, etc.)

**API:**
```typescript
import { getPanelTranslations, PanelLocale } from '@/lib/i18n/panel-translations';

const t = getPanelTranslations('fr'); // 'fr' | 'en' | 'nl' | 'ar'
t.sidebar.orders // → "Commandes"
t.status.EN_ATTENTE // → "En attente"
t.actions.startPreparation // → "Démarrer préparation"
```

---

### 3. Database Migraties ✅

**Migration 1:** `add_last_updated_by_tracking`
- ✅ Added `last_updated_by` to `orders` table
- Values: 'ADMIN', 'CAISSE', 'SYSTEM'
- Tracks which role made last update

**Migration 2:** `add_actor_role_to_status_logs`
- ✅ Added `actor_role` to `status_logs` table
- Values: 'ADMIN', 'CAISSE', 'SYSTEM'
- Tracks who made status change

**Database Schema Verified:**
- ✅ orders (with last_updated_by)
- ✅ order_items
- ✅ status_logs (with actor_role)
- ✅ cancellations (reason_category, reason_detail)
- ✅ deliveries (all fields including proof_photo_url)
- ✅ couriers
- ✅ users (with whatsapp_number)
- ✅ products
- ✅ categories

All tables have proper RLS enabled!

---

### 4. Build Status ✅
**Latest Build:** SUCCESSFUL
- ✅ 15 routes generated
- ✅ No TypeScript errors
- ✅ All components compile
- ✅ PWA service worker registered
- ✅ File upload API route working

---

## 🔨 Nog Te Implementeren (To Do)

### 1. Admin Pages Integratie 🚧
**Wat:** Voeg AdminSidebar toe aan alle admin pages

**Files to Update:**
- `/app/admin/page.tsx`
- `/app/admin/dashboard/page.tsx`
- `/app/admin/orders/page.tsx`
- `/app/admin/products/page.tsx`
- `/app/admin/users/page.tsx`
- `/app/admin/history/page.tsx`

**Pattern:**
```tsx
import { AdminSidebar } from '@/components/AdminSidebar';

return (
  <div className="flex h-screen">
    <AdminSidebar />
    <div className="flex-1 overflow-auto">
      {/* Existing content */}
    </div>
  </div>
);
```

---

### 2. Complete Caisse Herimplementatie 🚧
**File:** `/app/caisse/page.tsx` (VOLLEDIG HERSCHRIJVEN)

**Required Features:**
- ✅ CaisseSidebar integratie
- ✅ Locale switcher (FR/EN/NL/AR) in header
- ✅ KPI chips bovenaan:
  - Today's orders
  - Today's revenue
  - Cancellations
  - Avg wait time
- ✅ Filters:
  - Status dropdown
  - Date picker
  - Type (pickup/delivery)
  - Search field (order#, customer, phone)
- ✅ Table layout (niet cards):
  - Columns: Time | Order# | Customer | Address | Total | Status | Actions
  - Status badges color-coded
- ✅ Action buttons per row:
  - Next status button (one-way flow)
  - Forward to courier (opens dialog)
  - Print ticket
  - Cancel (if EN_ATTENTE or EN_PREPARATION)
- ✅ Realtime sync (3 second interval)
- ✅ WhatsApp flows:
  - To customer: ONLY on "Démarrer préparation"
  - To courier: on assignment with full details
- ✅ Cancellation dialog:
  - Reason dropdown (NO_SHOW, WRONG_ORDER, TOO_LATE, OTHER)
  - Notes textarea
  - Confirm button
- ✅ Courier assignment dialog:
  - Courier dropdown
  - Preview message
  - Send button
- ✅ Print functionality:
  - A6/A5 ticket format
  - Logo, order#, date, customer, items, total
  - Delivery/Pickup badge
  - window.print()
- ✅ Update `last_updated_by` on all changes
- ✅ Log to `status_logs` with `actor_role`

**Status Flow:**
```
EN_ATTENTE
  ↓ Button: t.actions.startPreparation
EN_PREPARATION (+ WhatsApp to customer!)
  ↓ Button: t.actions.readyToSend
PRET_A_ENVOYER
  ↓ Button: t.actions.forwardToCourier (opens dialog)
EN_LIVRAISON
  ↓ (Livreur marks delivered)
LIVRE
```

---

### 3. RTL Support voor Arabic 🚧
**Files to Update:**
- `/app/globals.css` - Add RTL styles
- `/app/layout.tsx` - Add dir attribute based on locale
- All panel pages - Conditional RTL class

**Pattern:**
```tsx
const isRTL = locale === 'ar';

<div className={isRTL ? 'rtl' : 'ltr'} dir={isRTL ? 'rtl' : 'ltr'}>
```

**CSS:**
```css
[dir="rtl"] {
  direction: rtl;
}

[dir="rtl"] .flex {
  flex-direction: row-reverse;
}

/* Mirror icons for RTL */
[dir="rtl"] .lucide-arrow-right {
  transform: scaleX(-1);
}
```

---

### 4. WhatsApp Trigger Update 🚧
**File:** `/components/EnhancedCheckout.tsx`

**Change:**
- ❌ REMOVE WhatsApp sending from checkout success
- ✅ Only send when status changes to EN_PREPARATION

**Current:** Sends WhatsApp on order placement
**New:** Wait until Caisse/Admin clicks "Démarrer préparation"

---

### 5. Realtime Sync 🚧
**Implementation:** Short polling (3 seconds)

**Pattern:**
```tsx
useEffect(() => {
  const interval = setInterval(async () => {
    await fetchOrders();
  }, 3000);

  return () => clearInterval(interval);
}, []);
```

**Optimistic UI:**
```tsx
const handleStatusChange = async (orderId, newStatus) => {
  // 1. Update UI immediately
  setOrders(orders.map(o =>
    o.id === orderId ? { ...o, status: newStatus } : o
  ));

  // 2. Send to server
  await supabase.from('orders').update({
    status: newStatus,
    last_updated_by: 'CAISSE',
  }).eq('id', orderId);

  // 3. Log status change
  await supabase.from('status_logs').insert({
    order_id: orderId,
    from_status: oldStatus,
    to_status: newStatus,
    changed_by: user.id,
    actor_role: 'CAISSE',
  });
};
```

---

### 6. Locale Routing (Optional) 🔮
**Pattern:** `/{locale}/admin`, `/{locale}/caisse`

**Not critical:** Can use switcher in header instead
**Trade-off:** Adds complexity vs. simple dropdown

---

### 7. New Admin Pages 🔮
These routes exist in sidebar but pages don't exist yet:

- `/admin/couriers` - Manage couriers (CRUD)
- `/admin/social` - Social media links/settings
- `/admin/gallery` - Photo gallery management
- `/admin/settings` - SEO, SMTP, WhatsApp toggles
- `/caisse/print` - Batch print tickets
- `/caisse/couriers` - Quick courier list
- `/caisse/reports` - Daily/weekly reports
- `/caisse/settings` - Caisse preferences

**Priority:** LOW (can add later)

---

## 🎯 Critical Path (Prioriteit)

### Fase 1: Sidebar Integratie (1-2 uur)
1. ✅ Update alle 6 admin pages met AdminSidebar
2. ✅ Update caisse page met CaisseSidebar
3. ✅ Test navigatie werkt

### Fase 2: Caisse Herimplementatie (3-4 uur)
1. ✅ Rebuild caisse page met table layout
2. ✅ Add KPIs bovenaan
3. ✅ Add filters
4. ✅ Implement all action buttons
5. ✅ Add dialogs (cancel, courier)
6. ✅ Implement print
7. ✅ Add WhatsApp logic
8. ✅ Add realtime sync
9. ✅ Test complete flow

### Fase 3: WhatsApp Fix (30 min)
1. ✅ Remove WhatsApp from EnhancedCheckout
2. ✅ Test customer only gets message on "Démarrer préparation"

### Fase 4: RTL Support (1 uur)
1. ✅ Add RTL CSS
2. ✅ Add dir attribute logic
3. ✅ Test Arabic layout
4. ✅ Fix any icon/layout issues

### Fase 5: Testing & Polish (1-2 uur)
1. ✅ Test Admin → Caisse sync
2. ✅ Test all WhatsApp flows
3. ✅ Test cancellation
4. ✅ Test print
5. ✅ Test all 4 languages
6. ✅ Test RTL
7. ✅ Final build

**Total Estimated Time:** 7-10 uur

---

## 📦 Infrastructure Complete

✅ Database schema ready
✅ Sidebar components ready
✅ i18n system ready (4 languages)
✅ WhatsApp utils ready
✅ Print utils ready
✅ Upload API ready
✅ PWA ready
✅ Build passing

**The foundation is solid!** Now we just need to integrate everything into the existing pages.

---

## 🚀 Next Steps

**Option A: Full Implementation**
Implement all 5 phases above to deliver complete system

**Option B: MVP First**
Focus on Fase 1-3 only:
- Sidebar integration (easy)
- Caisse rebuild (complex but critical)
- WhatsApp fix (simple)

Skip RTL for now, can add later.

**Recommendation:** Option B - Get core functionality working first, then polish.

---

## 💡 Implementation Notes

### Caisse Page Structure
```tsx
<div className="flex h-screen">
  <CaisseSidebar />
  <div className="flex-1 flex flex-col">
    <header>
      {/* User info, locale switcher, refresh, logout */}
    </header>

    <main className="flex-1 overflow-auto p-4">
      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4 mb-4">
        <KPICard label={t.kpi.todayOrders} value={kpi.orders} />
        {/* ... */}
      </div>

      {/* Filters */}
      <Card>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <Input placeholder={t.filters.search} />
            <Select>{/* Status */}</Select>
            <Select>{/* Type */}</Select>
            <DatePicker />
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Time</TableHead>
            <TableHead>Order#</TableHead>
            {/* ... */}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredOrders.map(order => (
            <TableRow key={order.id}>
              {/* ... */}
              <TableCell>
                <ActionButtons order={order} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </main>
  </div>

  {/* Dialogs */}
  <CancelDialog />
  <CourierDialog />
</div>
```

### Print Ticket Template
```typescript
const printTicket = (order: Order) => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        @page { size: A6; margin: 10mm; }
        body { font-family: monospace; }
        .header { text-align: center; font-weight: bold; }
        .badge { background: #000; color: #fff; padding: 2px 8px; }
      </style>
    </head>
    <body>
      <div class="header">SUJA RESTAURANT</div>
      <div class="header">${t.print.order} #${order.order_number}</div>
      <p><strong>${t.print.date}:</strong> ${new Date().toLocaleString()}</p>
      <p><span class="badge">${order.delivery_type === 'delivery' ? t.print.delivery : t.print.pickup}</span></p>
      <hr>
      <!-- Customer info -->
      <hr>
      <!-- Items -->
      <hr>
      <div><strong>${t.print.total}:</strong> ${(order.total / 100).toFixed(2)} MAD</div>
    </body>
    </html>
  `;

  const win = window.open('', '_blank');
  win.document.write(html);
  win.document.close();
  win.print();
};
```

---

**Status:** Infrastructure ready, integration pending
**Build:** ✅ PASSING
**Database:** ✅ READY
**Translations:** ✅ COMPLETE (FR/EN/NL/AR)
