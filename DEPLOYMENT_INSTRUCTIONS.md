# Deployment Instructies

## Het Probleem
Je kreeg een "Page not found" foutmelding omdat:
1. Je mogelijk de verkeerde directory hebt geupload naar je hosting platform
2. De routing configuratie ontbrak voor je hosting platform

## De Oplossing

### Stap 1: Build je project
```bash
npm run build
```

Dit maakt een `out` directory aan met alle statische bestanden.

### Stap 2: Upload de juiste directory

**BELANGRIJK:** Je moet de **`out`** directory uploaden, NIET de root directory van je project.

### Hosting Platform Specifieke Instructies

#### Voor Netlify:
1. Zorg dat je `netlify.toml` bestand in je project staat (dit is al toegevoegd)
2. Upload de hele project directory OF
3. Gebruik Netlify CLI:
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod --dir=out
   ```

#### Voor Vercel:
1. Gebruik de Vercel CLI:
   ```bash
   npm install -g vercel
   vercel --prod
   ```
2. Of upload via de Vercel dashboard en selecteer Next.js als framework

#### Voor andere hosting platforms (Firebase, AWS S3, etc.):
1. Upload alleen de inhoud van de `out` directory
2. Configureer je hosting om alle requests naar `index.html` te routeren (voor client-side routing)

### Stap 3: Controleer je Environment Variables
Zorg dat je `.env` variabelen correct zijn ingesteld in je hosting platform:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Testen
Na deployment, test de volgende routes:
- `/` (homepage)
- `/login`
- `/admin`
- `/kitchen`
- `/caisse`
- `/livreur`

Alle routes zouden moeten werken zonder "Page not found" fouten.
