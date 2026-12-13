# CWMA & FinSA Voice Coach

A private, real-time AI voice simulator built for **SAQ CWMA (Certified Wealth Management Advisor) & FinSA** oral exam practice. Powered by the **Gemini Live API** (`gemini-4-live`) and designed specifically to ease performance anxiety with gradual exposure, micro-drills, an on-screen Safety-Net Coach, and a 20-criteria post-call Observer Scorecard.

## Features
- **Real-time voice client meetings** with natural interruption handling (Gemini Live API).
- **6 Practice Modes:** Full 30–60 min Mock Exam + 5 focused Micro-Drills (*Opening & FinSA*, *Fact-Finding*, *Proposal Pitch*, *Objection Handling*, *Closing & Documentation*).
- **3 Comfort / Difficulty Levels:** *Level 1 Gentle & Supportive* → *Level 2 Standard SAQ Exam* → *Level 3 Tough Examiner*.
- **Built-in Swiss Private Banking Dossiers + Custom Case Study Input:** Paste or upload your own LGT / Fintelligence case notes.
- **Safety-Net Coach Overlay:** Live 5-phase advisory checklist, FinSA mandatory checkpoints, and an **"I Froze — Help Me Bridge"** button with breathing cues and natural recovery phrases.
- **Silent Observer Scorecard:** Grades the transcript against the 20-criteria SAQ CWMA / FinSA rubric (70% pass mark), highlighting strengths first plus concrete phrasing upgrades.
- **100% Client-Side & Private:** Runs directly on **GitHub Pages** with no backend server. Your Gemini API key is entered once in the browser and saved only in `localStorage`.

---

## Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, click **Connect Gemini API Key**, paste your key from [Google AI Studio](https://aistudio.google.com/apikey), put on headphones, and start practicing!

---

## Host on GitHub Pages (Free, 2 Minutes)

1. Create a new repository on GitHub (e.g. `cwma-voice-coach`).
2. Push this folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial CWMA Voice Coach"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/cwma-voice-coach.git
   git push -u origin main
   ```
3. In your GitHub repository, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) will automatically build and publish the app to:
   `https://<YOUR-USERNAME>.github.io/cwma-voice-coach/`
5. Open that link on any laptop or phone (HTTPS is enabled automatically by GitHub Pages, so microphone access works out of the box), enter your Gemini API key once in **Connect Gemini API Key**, and you're ready!

> **Privacy Note:** Because the app is a pure static site with Bring-Your-Own-Key (BYOK), never hardcode your API key into the repository. Each browser stores its own key locally in `localStorage`.
