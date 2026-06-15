# 🎵 SpotifyViz — DSC327 Interactive Visualization Project

> **Course:** Data Visualization Techniques (DSC327) | **Class:** BDS 6  
> **Due:** 17-06-2026 | **Marks:** 50 | **CLO 5**

A fully interactive web-based visualization dashboard built with **D3.js v7**, exploring the Spotify Tracks Dataset with 7 linked, filterable charts.

---

## 📁 Project Structure

```
spotify-viz/
├── index.html               ← Main dashboard page
├── README.md                ← This file
├── .nojekyll                ← Required for GitHub Pages
├── css/
│   └── style.css            ← Dark Spotify-inspired theme
├── js/
│   ├── utils.js             ← Shared helpers, tooltip, state
│   ├── main.js              ← Data loading, filtering, orchestration
│   ├── scatter.js           ← Scatter plot with brush selection
│   ├── genreBar.js          ← Horizontal bar chart (click to filter)
│   ├── radar.js             ← Spider/radar chart for audio features
│   ├── histogram.js         ← Popularity distribution histogram
│   ├── bubble.js            ← Artist bubble chart
│   ├── heatmap.js           ← Audio feature correlation heatmap
│   ├── violin.js            ← Box plot of tempo by genre
│   └── table.js             ← Sortable/searchable track table
└── data/
    └── spotify-tracks-dataset-detailed.csv   ← ⚠ YOU MUST ADD THIS FILE
```

---

## ⚙️ Setup Instructions (Step by Step)

### Step 1 — Prerequisites
You need **Node.js** installed (just for a local server). Download from https://nodejs.org

### Step 2 — Clone / Download the project
If using Git:
```bash
git clone https://github.com/YOUR_USERNAME/spotify-viz.git
cd spotify-viz
```
Or just unzip the project folder wherever you want.

### Step 3 — Add the dataset
Copy your CSV file into the `data/` folder:
```
spotify-viz/
└── data/
    └── spotify-tracks-dataset-detailed.csv    ← paste it here
```
> ⚠️ The filename must match exactly: `spotify-tracks-dataset-detailed.csv`

### Step 4 — Run a local server
D3 loads CSV via HTTP, so you **cannot** just open `index.html` by double-clicking.  
Run one of these from inside the `spotify-viz/` folder:

**Option A — Node.js (recommended):**
```bash
npx serve .
```
Then open: http://localhost:3000

**Option B — Python (if installed):**
```bash
python -m http.server 8080
```
Then open: http://localhost:8080

**Option C — VS Code Live Server:**
Install the "Live Server" extension → right-click `index.html` → "Open with Live Server"

---

## 🌐 Deploy to GitHub Pages (Live Hosting)

### Step 1 — Create a GitHub repository
1. Go to https://github.com → click **New repository**
2. Name it `spotify-viz` (or anything you like)
3. Set it to **Public**
4. Do NOT initialize with README (you already have one)
5. Click **Create repository**

### Step 2 — Push your code
Inside your `spotify-viz/` folder, run these commands one by one:
```bash
git init
git add .
git commit -m "Initial commit - SpotifyViz DSC327 project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/spotify-viz.git
git push -u origin main
```
Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3 — Enable GitHub Pages
1. Go to your repo on GitHub
2. Click **Settings** tab
3. Click **Pages** in the left sidebar
4. Under **Source**, select branch: `main`, folder: `/ (root)`
5. Click **Save**

### Step 4 — Your live URL
After 1–2 minutes, your dashboard will be live at:
```
https://YOUR_USERNAME.github.io/spotify-viz/
```

> ⚠️ **Important:** GitHub Pages has a 100MB file size limit per file. If your CSV is larger than 100MB, you will need to use Git LFS. See: https://git-lfs.github.com

---

## 📊 Visualizations

| Chart | Type | Interaction |
|---|---|---|
| Energy vs Danceability | Scatter Plot | Brush to select, axis swapping, hover tooltips |
| Tracks by Genre | Bar Chart | Click bar to filter all charts |
| Audio Feature Radar | Spider Chart | Updates on genre filter |
| Popularity Distribution | Histogram | Hover for bin details, mean line |
| Top Artists | Bubble Chart | Hover for artist stats |
| Feature Correlations | Heatmap | Hover for Pearson r value |
| Tempo by Genre | Box Plot | Hover for Q1/Q3/median stats |
| Track Explorer | Table | Sort by any column, search by name/artist |

## 🎛️ Global Filters (affect all charts)
- **Genre dropdown** — filter by any genre
- **Popularity slider** — set minimum popularity threshold
- **Explicit toggle** — show clean/explicit/all tracks
- **Search box** — search tracks and artists in the table
- **Reset button** — clear all filters

---

## 🛠️ Technologies Used
- **D3.js v7** — All visualizations
- **Vanilla HTML/CSS/JS** — No frameworks
- **GitHub Pages** — Hosting

---

## 👥 Group Members
- Member 1: ___________________________
- Member 2: ___________________________

**Dataset:** Spotify Tracks Dataset Detailed (18MB, ~100k+ tracks)
