# SkillVector

Skill-gap analysis and career-readiness app.
**React (Vite) frontend + FastAPI backend.** In production FastAPI serves the built frontend too, so the whole app is **one service and one link**.

```
SkillVector/
├── backend/            FastAPI app, data, tests
│   ├── app/
│   ├── data/
│   ├── static/         <- built frontend (committed, served by FastAPI)
│   └── requirements.txt
├── frontend/           React source code
└── render.yaml         one-click deploy config for Render
```

---

## 1. Run locally in VS Code

Needs **Python 3.10+** and **Node 18+**. Open the `SkillVector` folder in VS Code, then open **two terminals** (Terminal -> New Terminal).

**Terminal 1: backend**

Windows (PowerShell):
```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```
Mac/Linux:
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
> PowerShell blocks the activate script? Run once: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

**Terminal 2: frontend**
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173**. API docs: http://127.0.0.1:8000/docs

Run tests: `cd backend && pytest`

> Quick check without Node: after Terminal 1 alone, http://127.0.0.1:8000 already serves the pre-built app from `backend/static`.

### After changing frontend code
```bash
cd frontend
npm run build      # rebuilds into backend/static
```
Commit `backend/static` along with your changes so the deployed site updates.

---

## 2. Push to GitHub

```bash
cd SkillVector
git init
git add .
git commit -m "SkillVector"
git branch -M main
git remote add origin https://github.com/<your-username>/SkillVector.git
git push -u origin main
```
(If the repo already has files, use `git push -u origin main --force` once to replace them.)

---

## 3. Get a live link (Render, free)

1. Go to https://render.com and sign in with GitHub.
2. **New +** -> **Blueprint** -> pick your SkillVector repo -> **Apply**.
   Render reads `render.yaml`, installs dependencies, generates a secret key and starts the app.
3. Wait for the first deploy (about 3-5 minutes). Your link looks like `https://skillvector-xxxx.onrender.com`.

**Manual setup instead of Blueprint:** New + -> Web Service -> pick the repo, then set:

| Field | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |
| Env var | `SKILLVECTOR_SECRET_KEY` = any long random string |
| Env var | `PYTHON_VERSION` = `3.12.3` |

Railway works the same way (same root directory and start command).

### Free-tier notes
- The site sleeps after ~15 min of no traffic, so the first visit afterwards takes ~30-60 s to wake up.
- User accounts live in a SQLite file that **resets on every redeploy/restart** on free hosting. The skill analysis and roadmap work normally; only registered accounts are lost. For permanent accounts, move to a hosted database (e.g. Postgres) later.

## Environment variables

| Name | Purpose |
|---|---|
| `SKILLVECTOR_SECRET_KEY` | Signs login tokens. Set it in production. |
| `CORS_ORIGINS` | Optional. Comma-separated extra origins, only if the frontend is hosted separately. |
| `VITE_API_BASE` | Optional. Frontend build-time backend URL, only for separate hosting. |
