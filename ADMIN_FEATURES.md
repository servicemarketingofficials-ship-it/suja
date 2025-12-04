# Admin Panel - Complete Feature List 🎛️

## Overview

The admin panel is a comprehensive management system with 5 major sections accessible from `/admin`.

---

## 1. Dashboard (`/admin/dashboard`)

### Statistics Overview
- **Orders & Revenue**: Toggle between today/week/month/year
- **Average order value**: Calculated from completed orders
- **Total order count**: By selected date range

### Performance Metrics
- **Average preparation time**: Kitchen efficiency tracking
- **Average delivery time**: Courier performance
- **Visual progress bars**: Easy to understand at a glance

### Cancellation Analytics
- **Breakdown by reason**:
  - CLIENT_REQUEST
  - OUT_OF_STOCK
  - WRONG_ADDRESS
  - NO_ANSWER
  - OTHER
- **Count per category**: Identify common issues

### Bestsellers (30-day rolling)
- **Top 10 products**: By quantity sold
- **Category grouping**: See which categories perform best
- **Visual ranking**: 1-10 with icons

### Peak Hours Heatmap
- **24-hour visualization**: See order patterns
- **Intensity coloring**: Darker = more orders
- **Hover details**: Exact order count per hour
- **Optimize staffing**: Plan based on data

---

## 2. Order Management (`/admin/orders`)

### Real-time Order Display
- **Auto-refresh**: Live order feed
- **Color-coded cards**: Instant status recognition
  - Yellow: EN_ATTENTE
  - Blue: EN_PREPARATION
  - Orange: PRET_A_ENVOYER
  - Purple: EN_LIVRAISON
  - Green: LIVRE
  - Red: ANNULE

### Order Actions
- **Status progression buttons**:
  - "Démarrer préparation" (EN_ATTENTE → EN_PREPARATION)
  - "Prêt à envoyer" (EN_PREPARATION → PRET_A_ENVOYER)
  - "Envoyer au livreur" (PRET_A_ENVOYER → EN_LIVRAISON)
- **Courier assignment dialog**:
  - Select active courier from dropdown
  - Automatic WhatsApp notification with:
    - Order details
    - Customer info
    - Google Maps link
    - Items list
    - Amount to collect
- **Cancellation with reasons**:
  - Dropdown for reason category
  - Optional detailed notes
  - Logged for analytics

### Order Information Display
- Order number (e.g., #SJ2510273665)
- Time since created (e.g., "15 mins ago")
- Customer name and phone (click-to-call)
- Address with Google Maps link (if delivery)
- Delivery type badge (🚗 Livraison / 🏪 À emporter)
- Total amount
- Payment status

---

## 3. Products Management (`/admin/products`)

### Product Grid View
- **Card-based layout**: Visual product display
- **Image preview**: 200px height thumbnails
- **Quick actions**: Edit/Delete buttons
- **Status badges**:
  - ⭐ Featured (yellow)
  - Stock épuisé (red)

### Create/Edit Product Dialog
All fields support multi-language input:

#### Basic Information
- **Name** (FR, EN, NL, AR)
- **Description** (FR, EN, NL, AR)
- **Price** (in MAD, decimal format)
- **Category** (dropdown selection)

#### Media
- **Image URL**: Link to product photo
- **Preview**: Show image before saving

#### Settings
- **Available/Out of stock**: Toggle switch
- **Featured product**: Highlight on menu
- **Allergens**: Array of allergen tags

#### Validation
- All language fields required
- Price must be positive
- Category must be selected
- Image URL validated

---

## 4. User Management (`/admin/users`)

### User Card Display
- **Full name** and **email**
- **Role badge** (color-coded):
  - Red: ADMIN
  - Blue: CAISSE
  - Green: KITCHEN
  - Purple: LIVREUR
- **WhatsApp number** (if applicable)
- **Active/Inactive status**
- **Edit/Delete actions**

### Create/Edit User Dialog

#### Required Fields
- **Email**: Unique identifier (cannot change after creation)
- **Full name**: Display name
- **Role**: CAISSE, KITCHEN, or LIVREUR
- **Password**: Required for new users, optional for updates

#### Optional Fields
- **WhatsApp number**: Required for LIVREUR role
- **Active status**: Enable/disable account

#### Security
- **Passwords hashed** with bcrypt (10 rounds)
- **ADMIN users protected**: Cannot delete admin account
- **Automatic courier creation**: LIVREUR users get courier entry

### Use Cases
- **Onboard new staff**: Create accounts as needed
- **Reset passwords**: Update forgotten passwords
- **Deactivate users**: Temporarily disable without deleting
- **Update phone numbers**: Change courier WhatsApp

---

## 5. History & Export (`/admin/history`)

### Filtering System

#### Search
- **Order number**: Find specific orders
- **Customer name**: Search by name
- **Phone number**: Search by contact

#### Date Range
- **Start date**: Beginning of range
- **End date**: End of range
- **Visual feedback**: Shows count of filtered orders

### Export Features

#### CSV Export
- **Custom date range**: Select period to export
- **Complete data**: All order information
- **Columns included**:
  - Order Number
  - Date
  - Customer Name
  - Phone
  - Delivery Type
  - Status
  - Payment Status
  - Total (MAD)
  - Items (pipe-separated list)
  - Notes

#### Download
- **Automatic filename**: `orders_YYYY-MM-DD_YYYY-MM-DD.csv`
- **UTF-8 encoding**: Supports all languages
- **Excel compatible**: Opens in spreadsheet software

### Data Cleanup

#### Bulk Delete
- **Date-based selection**: Choose range to delete
- **Confirmation required**: Prevents accidents
- **Cascading delete**: Removes related data:
  - Order items
  - Status logs
  - Deliveries
  - Cancellations
- **Use case**: Free up hosting space

#### Safety
- **Preview count**: Shows how many orders will be deleted
- **Confirmation dialog**: Double-check before deletion
- **No undo**: Data is permanently removed

### Order History Table

#### Columns
- **N° Commande**: Order number
- **Date**: Full timestamp
- **Client**: Customer name
- **Téléphone**: Phone number
- **Type**: Pickup/Delivery icon
- **Statut**: Color-coded badge
- **Total**: Amount in MAD

#### Features
- **Sortable**: Click headers to sort
- **Scrollable**: Handles long lists
- **Responsive**: Works on tablets
- **500 limit**: Most recent orders

---

## Navigation

### Main Admin Page (`/admin`)
- **Dashboard cards**: Quick overview stats
- **Navigation grid**: 5 clickable cards:
  1. Dashboard & Statistiques
  2. Gestion des commandes
  3. Produits (CRUD)
  4. Utilisateurs (Rôles)
  5. Historique (Export & nettoyage)

### Consistent Header
All admin pages have:
- Page title
- Current user name
- Navigation button (back to dashboard or main)
- Logout button

---

## Security

### Access Control
- **Admin-only**: All sections require ADMIN role
- **Session validation**: Checks on every page load
- **Automatic redirect**: Non-admins sent to login

### Data Protection
- **RLS policies**: Database-level security
- **Password hashing**: bcrypt with salt
- **No plain text**: Passwords never stored unhashed

### Audit Trail
- **Status logs**: Every status change recorded
- **User tracking**: Who made what change
- **Timestamps**: When changes occurred

---

## Performance

### Optimization
- **Lazy loading**: Images load on demand
- **Pagination**: Limits database queries
- **Caching**: Client-side data storage
- **Auto-refresh intervals**: Reasonable polling

### Scalability
- **500 order limit**: Prevents slow queries
- **Indexed queries**: Fast database lookups
- **Efficient joins**: Optimized SQL

---

## Mobile Support

All admin pages are responsive:
- **Tablet-optimized**: Works on iPad
- **Touch-friendly**: Large tap targets
- **Readable text**: Appropriate font sizes
- **Grid layouts**: Adapt to screen size

**Note**: Kitchen and Livreur panels are better suited for mobile devices.

---

## Analytics Capabilities

With the full admin system, you can now:

✅ Track revenue trends over time
✅ Identify peak ordering hours
✅ Monitor preparation/delivery efficiency
✅ Analyze cancellation patterns
✅ Spot bestselling products
✅ Manage inventory proactively
✅ Optimize staffing schedules
✅ Export data for external analysis
✅ Clean old data to save space
✅ Maintain complete audit trail

**The admin panel is production-ready and fully functional!** 🎉
