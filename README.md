# 💅 Ale Abella Nails — Price Calculator PWA

A professional nail service price calculator with WhatsApp quote sharing,
bilingual support (EN/ES), admin panel, statistics, and custom message templates.

---

## 🚀 Deploy to Vercel (step-by-step)

### Step 1 — Install Node.js (if you don't have it)
Download from: https://nodejs.org  
Choose the LTS version (e.g. 20.x). Install and restart your terminal.

Verify: `node -v` should print v18+ or v20+

---

### Step 2 — Create a GitHub account (free)
Go to https://github.com and sign up if you don't have an account.

---

### Step 3 — Install Git (if you don't have it)
Download from: https://git-scm.com/downloads  
Install with default options.

---

### Step 4 — Upload this project to GitHub

Open Terminal (Mac/Linux) or Command Prompt (Windows) and run:

```bash
# Navigate to the project folder (adjust path as needed)
cd path/to/abella-nails

# Install dependencies
npm install

# Initialize Git repository
git init
git add .
git commit -m "Initial commit — Ale Abella Nails PWA"

# Create a new repo on GitHub at https://github.com/new
# Name it: abella-nails
# Keep it Private, don't add README

# Then connect and push (replace YOUR_USERNAME):
git remote add origin https://github.com/YOUR_USERNAME/abella-nails.git
git branch -M main
git push -u origin main
```

---

### Step 5 — Deploy on Vercel (free)

1. Go to https://vercel.com and click **Sign Up**
2. Choose **Continue with GitHub** — authorize Vercel
3. Click **Add New → Project**
4. Find **abella-nails** in the list and click **Import**
5. Vercel auto-detects Next.js — no settings to change
6. Click **Deploy**
7. Wait ~2 minutes — done! ✅

Your app is now live at:
`https://abella-nails.vercel.app`

(You can customize this URL in Vercel settings → Domains)

---

### Step 6 — Connect a custom domain (optional)

If you have a domain like `abella-nails.com`:
1. In Vercel → your project → Settings → Domains
2. Type your domain and click Add
3. Follow the DNS instructions (takes 5–30 min to propagate)

---

## 📱 Install as PWA on iPhone

1. Open your Vercel URL in **Safari** (must be Safari on iOS)
2. Tap the **Share** button (square with arrow at bottom)
3. Scroll down and tap **"Add to Home Screen"**
4. Name it "Abella Nails" and tap **Add**
5. The app icon appears on your home screen — opens like a native app ✅

---

## 📱 Install as PWA on Android

1. Open your Vercel URL in **Chrome**
2. Tap the **three dots menu** (top right)
3. Tap **"Add to Home screen"** or **"Install app"**
4. Tap **Add** — done ✅

---

## 🖥️ Install as PWA on Desktop (Chrome/Edge)

1. Open the URL in Chrome or Edge
2. Look for the **install icon** (⊕) in the address bar (right side)
3. Click it and confirm — the app opens as a standalone window ✅

---

## 🎨 Replace the App Icon with your logo

The placeholder icons are a dark brown circle with a gold dot.
To use your real logo:

1. Prepare a square PNG of your logo (minimum 512×512 px)
2. Go to: https://www.pwabuilder.com/imageGenerator
3. Upload your logo
4. Download the generated icons
5. Replace all files in `/public/icons/` with the downloaded ones
6. Commit and push → Vercel redeploys automatically

---

## 🔑 Change the Admin Password

Open `components/NailStudioCalculator.jsx`, line 5:

```js
const ADMIN_PASSWORD = "abella2024";
```

Change `"abella2024"` to your new password, save, commit and push.

---

## 🔄 Update prices or content

Every time you make changes:
```bash
git add .
git commit -m "Update prices"
git push
```
Vercel redeploys automatically in ~1 minute.

---

## 📁 Project structure

```
abella-nails/
├── app/
│   ├── layout.js          # PWA meta tags, manifest link
│   ├── page.js            # Main page (loads calculator)
│   └── globals.css        # Global styles
├── components/
│   └── NailStudioCalculator.jsx   # ← Main app (all logic here)
├── public/
│   ├── manifest.json      # PWA manifest
│   └── icons/             # App icons (replace with your logo)
├── next.config.js         # Next.js + PWA configuration
├── package.json
└── generate_icons.py      # Run to regenerate placeholder icons
```

---

## 🛠️ Run locally (development)

```bash
npm install
npm run dev
# Open http://localhost:3000
```

---

## 📞 Support

App built by Claude (Anthropic) for Ale Abella Nails.
"# abella-nails" 
