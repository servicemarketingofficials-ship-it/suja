# 📱 PWA Push Notifications voor Livreur Panel

## ✅ Wat is geïmplementeerd

Het livreur panel ondersteunt nu **PWA Push Notifications** die werken zelfs wanneer:
- De app is gesloten
- Het scherm is vergrendeld
- De telefoon op de achtergrond draait
- De browser tab niet actief is

## 🚀 Hoe te gebruiken

### Stap 1: Installeer de app op het beginscherm

**Op Android:**
1. Open https://jouw-domain.com/livreur in Chrome
2. Log in als bezorger
3. Klik op het menu (3 puntjes) → "Toevoegen aan startscherm"
4. Bevestig en de app verschijnt op je beginscherm

**Op iOS (Safari):**
1. Open https://jouw-domain.com/livreur in Safari
2. Log in als bezorger
3. Tik op het "Delen" icoon (vierkant met pijl)
4. Scroll naar beneden → "Zet op beginscherm"
5. Bevestig

### Stap 2: Sta notificaties toe

Wanneer je het livreur panel opent, vraagt de browser om toestemming voor notificaties:
- Klik op **"Toestaan"** / **"Allow"**
- Dit moet je maar één keer doen

### Stap 3: Klaar!

Vanaf nu ontvang je automatisch een notificatie wanneer:
- Een nieuwe bestelling wordt toegewezen aan jou
- Een bestelling klaarstaat voor ophalen
- Zelfs als de app gesloten is!

## 🔔 Notificatie Gedrag

### Wanneer de app OPEN is:
- Groene banner rechts bovenin het scherm
- Geluid notificatie
- Automatisch verdwijnt na 5 seconden

### Wanneer de app GESLOTEN is:
- Systeem push notificatie
- Trillingspatroon (vibratie)
- Klik op notificatie → opent direct het livreur panel
- Blijft zichtbaar tot je erop klikt

## 🔧 Technische Details

### Service Worker
- Geregistreerd: `/sw.js`
- Luistert naar push events
- Werkt offline
- Automatische cache management

### Realtime Updates
- Supabase Realtime subscription
- Filter: alleen jouw bestellingen (`assigned_courier_id`)
- Live indicator (groene pulserende dot)
- Geen handmatige refresh nodig

### Notificatie Features
- **Icon**: Restaurant logo (S-logo)
- **Vibratie**: 200ms-100ms-200ms patroon
- **Persistentie**: Blijft zichtbaar tot klik
- **Action**: Opent livreur panel bij klik

## 📋 Vereisten

### Browser Support
- ✅ Chrome (Android)
- ✅ Firefox (Android)
- ✅ Samsung Internet
- ⚠️ Safari (iOS) - beperkte push support, maar in-app notificaties werken wel
- ❌ iOS Chrome/Firefox - gebruikt Safari engine, zelfde beperkingen

### Permissies
- ✅ Notificatie permissie
- ✅ Service Worker support
- ✅ Background sync (optioneel)

## 🎯 Voorbeelden

### Scenario 1: Scherm vergrendeld
```
[Nieuwe bestelling] → [Push notificatie] → [Vibratie] → [Scherm licht op]
Bezorger ontgrendelt telefoon → Klikt op notificatie → Livreur panel opent
```

### Scenario 2: Andere app open
```
[Nieuwe bestelling] → [Push notificatie banner] → [Geluid]
Bezorger klikt op banner → Switcht naar livreur panel
```

### Scenario 3: Livreur panel open
```
[Nieuwe bestelling] → [Groene banner in-app] → [Geluid]
Automatisch update → Nieuwe bestelling verschijnt in lijst
```

## 🐛 Troubleshooting

### Geen notificaties ontvangen?

1. **Check notificatie permissie:**
   - Android: Instellingen → Apps → Suja → Notificaties → Toestaan
   - iOS: Instellingen → Safari → Websites → Notificaties

2. **Check Do Not Disturb:**
   - Zorg dat "Niet storen" uitstaat
   - Of voeg Suja toe aan uitzonderingen

3. **Check internet verbinding:**
   - Realtime updates vereisen actieve internetverbinding
   - Check WiFi/4G/5G status

4. **Herinstalleer de app:**
   - Verwijder van beginscherm
   - Clear browser cache
   - Installeer opnieuw

### App opent niet bij klik op notificatie?

1. **Force-close alle browser tabs**
2. **Herstart de browser**
3. **Test opnieuw**

## 🔐 Privacy & Security

- ✅ Push notificaties bevatten GEEN gevoelige klantgegevens
- ✅ Alleen bestellingsnummer en status
- ✅ Volledige details pas zichtbaar na inloggen
- ✅ Notificaties alleen naar geautoriseerde bezorgers

## 📝 Notities

- Notificaties werken alleen voor NIEUWE bestellingen (status: PRETE)
- Bij eerste load geen notificatie (voorkomt spam)
- Notificaties worden per courier gefilterd
- Maximum één notificatie per bestelling

## 🎨 Icoon Aanpassing

Het standaard icoon is een simpele "S" in oranje. Om een eigen logo te gebruiken:

1. Maak een 512x512px PNG afbeelding
2. Vervang `/public/icon.svg` met `/public/icon-512.png`
3. Update ook een 192x192px versie: `/public/icon-192.png`
4. Update `manifest.json` om PNG bestanden te gebruiken
5. Update service worker en livreur page om nieuwe iconen te gebruiken

---

**Status:** ✅ Volledig geïmplementeerd en klaar voor productie
**Laatste update:** December 2025
