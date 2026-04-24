# SRM Full Stack Challenge — BFHL API

## Project Structure
```
srm-challenge/
├── backend/       ← Express REST API
│   ├── index.js
│   └── package.json
└── frontend/
    └── index.html ← Single-page frontend
```

## 🔧 Setup

### 1. Update your credentials
Open `backend/index.js` and change these 3 lines at the top:
```js
const USER_ID = "yourname_ddmmyyyy";      // e.g. "johndoe_17091999"
const EMAIL_ID = "you@college.edu";
const COLLEGE_ROLL = "21CSXXXX";
```

### 2. Run locally
```bash
cd backend
npm install
npm start          # runs on http://localhost:3000
```

Open `frontend/index.html` in your browser.

---

## 🚀 Deployment

### Backend → Render (free)
1. Push to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your repo, set root dir to `backend/`
4. Build command: `npm install`
5. Start command: `node index.js`
6. Deploy → copy the URL (e.g. `https://srm-bfhl.onrender.com`)

### Frontend → Netlify (free)
1. Go to [netlify.com](https://netlify.com) → Deploy → Drag & Drop
2. Drag the `frontend/` folder
3. After deploy, open the site and update the API URL input to your Render URL

### Alternative: Deploy both on Vercel
1. `npm i -g vercel`
2. In `backend/`: `vercel --prod`
3. In `frontend/`: `vercel --prod`

---

## ✅ Test Cases

**Basic tree:**
```
"A->B", "A->C", "B->D"
```

**With cycle:**
```
"X->Y", "Y->Z", "Z->X"
```

**Full spec example:**
```
"A->B", "A->C", "B->D", "C->E", "E->F", "X->Y", "Y->Z", "Z->X", "P->Q", "Q->R", "G->H", "G->H", "G->I", "hello", "1->2", "A->"
```

---

## API Reference

`POST /bfhl`  
`Content-Type: application/json`

```json
{ "data": ["A->B", "A->C", "B->D"] }
```
