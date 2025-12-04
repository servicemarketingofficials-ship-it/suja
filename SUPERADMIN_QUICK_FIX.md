# 🔥 SUPERADMIN Quick Fix

## Probleem: "Ongeldige role: SUPERADMIN" bij inloggen

Dit gebeurt wanneer een user wel in `auth.users` bestaat maar niet de juiste role heeft in `public.users`.

## ✅ Oplossing: Update Bestaande User naar SUPERADMIN

### Via Supabase SQL Editor:

```sql
-- Update een bestaande user naar SUPERADMIN
UPDATE users
SET role = 'SUPERADMIN', is_active = true
WHERE email = 'jouw-email@example.com';
```

### Controleer of het werkt:

```sql
-- Check de user role
SELECT id, email, full_name, role, is_active
FROM users
WHERE email = 'jouw-email@example.com';
```

## 🆕 Nieuwe SUPERADMIN Aanmaken

### Optie 1: Via Registratie Pagina (Makkelijkst!)

1. Ga naar `/login`
2. Klik tab **"Registreren"**
3. Vul in:
   - Naam: `Super Admin`
   - Email: `nieuw@superadmin.com`
   - Wachtwoord: `JouwWachtwoord123!`
   - Rol: **🔥 Super Admin**
4. Klik **"Account Aanmaken"**
5. ✅ Direct inloggen!

### Optie 2: Via Supabase Dashboard + SQL

**Stap 1: Maak auth user aan**
1. Ga naar Supabase Dashboard
2. Authentication → Users
3. "Add user" → "Create new user"
4. Email: `nieuw@superadmin.com`
5. Password: `SterkWachtwoord123!`
6. ✅ Auto Confirm User
7. Klik "Create user"

**Stap 2: Update role naar SUPERADMIN**
```sql
UPDATE users
SET role = 'SUPERADMIN'
WHERE email = 'nieuw@superadmin.com';
```

## 🔍 Troubleshooting

### Check of user bestaat in auth.users:
```sql
SELECT id, email, created_at
FROM auth.users
WHERE email = 'jouw-email@example.com';
```

### Check of user bestaat in public.users:
```sql
SELECT id, email, role, is_active
FROM public.users
WHERE email = 'jouw-email@example.com';
```

### Sync auth.users ID naar public.users:
```sql
-- Als de IDs niet matchen, sync ze:
UPDATE public.users
SET id = (SELECT id FROM auth.users WHERE email = 'jouw-email@example.com')
WHERE email = 'jouw-email@example.com';
```

## 📋 Alle SUPERADMIN Users Bekijken

```sql
SELECT id, email, full_name, role, is_active, created_at
FROM users
WHERE role = 'SUPERADMIN'
ORDER BY created_at DESC;
```

## ⚡ Snelle Fix Commands

```sql
-- Maak huidige admin user een SUPERADMIN
UPDATE users SET role = 'SUPERADMIN' WHERE role = 'ADMIN';

-- Activeer alle SUPERADMIN users
UPDATE users SET is_active = true WHERE role = 'SUPERADMIN';

-- Check hoeveel SUPERADMIN users er zijn
SELECT COUNT(*) as total_superadmins FROM users WHERE role = 'SUPERADMIN';
```

## 🎯 Huidige Situatie

Na deze fix is **`admin@marketingofficials.com`** nu een SUPERADMIN en kan inloggen!

```sql
-- Bevestiging:
SELECT email, role FROM users WHERE email = 'admin@marketingofficials.com';
-- Result: admin@marketingofficials.com | SUPERADMIN ✅
```

## 🔐 Inloggen

- **Email:** `admin@marketingofficials.com`
- **Wachtwoord:** Je bestaande wachtwoord
- **Route na login:** `/superadmin`

Je kunt nu inloggen en alle SUPERADMIN functies gebruiken!
