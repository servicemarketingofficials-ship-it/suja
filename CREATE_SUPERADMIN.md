# SuperAdmin Aanmaken

## ⚠️ BELANGRIJK: Eerst dit uitvoeren!

Je moet de SuperAdmin user aanmaken in **Supabase Auth**, niet alleen in de database.

## Optie 1: Via Supabase Dashboard (Meest Betrouwbaar ✅)

1. **Ga naar je Supabase Project Dashboard**
2. Klik op **"Authentication"** in de sidebar
3. Klik op **"Users"** tab
4. Klik op **"Add user"** → **"Create new user"**
5. Vul in:
   - **Email:** `superadmin@suja.com`
   - **Password:** `SuperAdmin2024!`
   - **Auto Confirm User:** ✅ (aanvinken)
6. Klik **"Create user"**

De user wordt nu aangemaakt in `auth.users` en automatisch gesynchroniseerd met `public.users` als SUPERADMIN!

## Optie 2: Via Edge Function

1. Open `CREATE_SUPERADMIN_TOOL.html` in je browser
2. Vervang `YOUR_SUPABASE_URL_HERE` met je Supabase URL
3. Klik op "SuperAdmin Aanmaken"

Of gebruik deze cURL command:

```bash
curl -X POST https://YOUR_SUPABASE_URL/functions/v1/create-superadmin \
  -H "Content-Type: application/json"
```

## Optie 3: Via JavaScript Console

Open de browser console op je website en voer uit:

```javascript
fetch('https://YOUR_SUPABASE_URL/functions/v1/create-superadmin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' }
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
```

## Inloggen als SuperAdmin

1. Ga naar `/login`
2. Email: `superadmin@suja.com`
3. Password: `SuperAdmin2024!`
4. Je wordt doorgestuurd naar `/superadmin`

## SuperAdmin Panel

Het SuperAdmin panel heeft **exact dezelfde functionaliteit** als het Admin panel:

- ✅ Dashboard met statistieken
- ✅ Bestellingen beheren
- ✅ Producten beheren (inclusief prijs updates!)
- ✅ Gebruikers & rollen beheren
- ✅ Koeriers beheren
- ✅ Social media instellingen
- ✅ Reserveringen beheren
- ✅ Historie & backups

## Routes

- SuperAdmin: `/superadmin/*`
- Admin: `/admin/*`
- Caisse: `/caisse/*`
- Kitchen: `/kitchen/*`
- Livreur: `/livreur/*`

## Veiligheid

- Wijzig het standaard wachtwoord direct na eerste login!
- SUPERADMIN heeft volledige toegang tot alle functies
- ADMIN heeft dezelfde toegang als SUPERADMIN (beide rollen zijn gelijkwaardig)
