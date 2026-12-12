# Riya Nigam — Portfolio

Editorial wireframe portfolio built with lightweight **React + Vite**.

## Quick Editing Guide

Almost everything on the site lives in one file: **`src/data/portfolio.js`**.

### 1. Add Your Cutout Hero Photo
1. Remove the background from your photo (e.g. with remove.bg or Canva) and export a transparent PNG.
2. Save it to `public/riya-cutout.png`.
3. In `src/data/portfolio.js`, set:
   ```js
   photoUrl: '/riya-cutout.png',
   photoOutline: 'yellow', // or 'terracotta'
   ```
   The site automatically turns your photo black-and-white and wraps your exact silhouette in an organic pastel-yellow (or terracotta) sticker border!

### 2. Add Your Resume PDF
1. Save your PDF to `public/resume.pdf`.
2. In `src/data/portfolio.js`, set:
   ```js
   resumeUrl: '/resume.pdf',
   ```

### 3. Customize Your 3 Case Studies
Edit the 3 objects inside `projects` in `src/data/portfolio.js`:
- `aura-spotify` (supports a `liveDemo.url` link + custom `cardImage`)
- `pixelpay-growth`
- `analytics-project` (rename `title` and `slug` whenever your project name is finalized)

## Local Development

```bash
npm install
npm run dev
```

## Deploying to Your Custom Domain (Free Static Hosting)

Run `npm run build` to create a lightweight `dist/` folder, or connect this repo directly to:
- **Cloudflare Pages** (recommended — free, fast, easy custom domain DNS; `_redirects` is already included)
- **Vercel** (`vercel.json` is already included)
- **Netlify** (`public/_redirects` is already included)
