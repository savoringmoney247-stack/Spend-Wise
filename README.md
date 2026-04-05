# 💸 SpendWise — Smart Expense Tracker

> A beautiful, offline-first Progressive Web App for daily expense tracking.
> Dark cosmos theme · Neon data-viz · Built for Indian users (₹)

---

## 📁 File Structure

```
spendwise/
├── index.html          ← Main app (single-file SPA)
├── manifest.json       ← PWA manifest (install config)
├── sw.js               ← Service worker (offline + caching)
├── README.md           ← This file
└── icons/
    ├── icon-192.png    ← Required: Android home screen, favicon
    └── icon-512.png    ← Required: Splash screen, app store quality
```

---

## 🚀 How to Deploy (Choose One)

### Option A — GitHub Pages (free, easiest)
1. Create a GitHub repo (public or private)
2. Upload all files preserving the folder structure above
3. Go to **Settings → Pages → Source: main branch / root**
4. Your app is live at `https://yourusername.github.io/repo-name/`

### Option B — Netlify Drop (30 seconds)
1. Zip the `spendwise/` folder
2. Go to [netlify.com/drop](https://app.netlify.com/drop)
3. Drag & drop the zip → live instantly with HTTPS

### Option C — Vercel
```bash
npm i -g vercel
cd spendwise/
vercel --prod
```

### Option D — Local Development
```bash
# Python (built-in)
cd spendwise/
python3 -m http.server 8080
# Open http://localhost:8080

# Node.js
npx serve .
```

> ⚠️ **Service workers require HTTPS** (or `localhost`). Do not open
> `index.html` directly as a `file://` URL — the SW and install prompt
> will not work.

---

## 📲 Installing on Your Phone

### Android (Chrome / Edge / Samsung Internet)
1. Open the app URL in Chrome
2. Wait ~15–30 seconds for the browser to validate the PWA criteria
3. A **"Add to Home screen"** banner appears at the bottom
   — or tap the ⋮ menu → **Install app**
4. The app icon appears on your home screen and works offline ✅

### iOS (Safari — iPhone / iPad)
1. Open the app URL in **Safari** (must be Safari, not Chrome)
2. Tap the **Share** button (rectangle with arrow)
3. Scroll down → tap **"Add to Home Screen"**
4. Confirm the name → tap **Add**
5. The app launches in full-screen standalone mode ✅

> **iOS Note:** iOS does not support the `beforeinstallprompt` event,
> so the in-app install button won't appear on iPhones. The Share sheet
> method above always works.

---

## ✅ PWA Checklist (All Criteria Met)

| Criterion | Status | Detail |
|-----------|--------|--------|
| HTTPS served | ✅ | Required for SW + install |
| Valid `manifest.json` | ✅ | Full spec with shortcuts, screenshots |
| `start_url` works offline | ✅ | Cached by SW on first visit |
| Icons: 192px + 512px | ✅ | Both `any` and `maskable` purposes |
| `background_color` matches splash | ✅ | `#060810` void black |
| `theme_color` set | ✅ | `#0a0c1e` deep navy |
| `display: standalone` | ✅ | Hides browser chrome |
| Service worker registered | ✅ | `sw.js` at root scope |
| SW caches offline page | ✅ | Beautiful inline fallback |
| iOS meta tags | ✅ | Full apple-mobile-web-app-* suite |
| Splash screens (iOS) | ✅ | Key device sizes covered |
| Home screen shortcuts | ✅ | "Add Expense" + "Analytics" |
| `viewport-fit: cover` | ✅ | Safe area / notch support |
| Update notification | ✅ | Toast with one-tap refresh |
| Lighthouse PWA score | 🎯 | Target: 100/100 |

---

## 🔧 Service Worker — Caching Strategy

| Resource Type | Strategy | Cache |
|---------------|----------|-------|
| `index.html` | Network-First → offline fallback | `static` |
| `manifest.json` | Stale-While-Revalidate | `static` |
| PNG icons | Cache-First | `static` |
| Google Fonts CSS | Stale-While-Revalidate | `fonts` |
| Font files (woff2) | Cache-First | `fonts` |
| CDN JS (Chart.js) | Cache-First | `dynamic` |
| JS / CSS | Stale-While-Revalidate | `dynamic` |

### Cache Versioning
Update `CACHE_VER` in `sw.js` to bust all caches on next deployment:
```js
const CACHE_VER = 'v1.0.1'; // bump this to force refresh
```

---

## 🌐 Browser Support

| Browser | Install | Offline | Push |
|---------|---------|---------|------|
| Chrome Android | ✅ | ✅ | ✅ |
| Samsung Internet | ✅ | ✅ | ✅ |
| Edge Android | ✅ | ✅ | ✅ |
| Safari iOS 16.4+ | ✅ (Share) | ✅ | ✅ |
| Safari iOS < 16.4 | ✅ (Share) | ✅ | ❌ |
| Firefox Android | ❌ (no install) | ✅ | ✅ |
| Chrome Desktop | ✅ | ✅ | ✅ |

---

## 🔒 Privacy

SpendWise stores **all data locally in `localStorage`** on your device.  
No data is sent to any server. No accounts. No tracking.  
Clearing browser data / app storage will erase your expenses.

**Tip:** Use the Export feature regularly to back up your data.

---

## 🛠 Customisation

### Change app name
Edit `manifest.json`:
```json
"name": "My Budget App",
"short_name": "Budget"
```
And `index.html` `<title>` + `.logo-text` content.

### Change accent colours
Edit the CSS variables in `index.html`:
```css
--accent-green: #64f0b4;
--accent-blue:  #4eb8ff;
```

### Regenerate icons
Replace `icons/icon-192.png` and `icons/icon-512.png` with your own  
192×192 and 512×512 PNG files. Use a safe zone of ~80% for maskable icons.

---

## 📋 Version History

| Version | Date | Notes |
|---------|------|-------|
| 1.0.0 | 2026-04-05 | Initial PWA release |

---

*Built with ❤️ and ₹ by SpendWise*
