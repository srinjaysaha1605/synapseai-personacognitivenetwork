<div align="center">

<img src="./public/readme-banner.jpg" alt="Synapse AI Banner" width="100%" />

# SYNAPSE AI

**Sharper thinking on demand.**

A dark, full-screen conversational workspace built around specialized thinking modes—so you can challenge assumptions, ask better questions, check evidence, or turn messy goals into clear plans.

</div>

---

## Thinking Modes

Scroll through modes in a full-screen **vertical carousel** (mouse wheel, arrow keys, swipe, or the right-hand index rail), each represented by a distinct colored icon.

| Mode | What it does |
| :--- | :--- |
| **Devil's Advocate** | Stress-tests ideas, spots blind spots, and offers sharp counterpoints. |
| **Socratic Guide** | Helps you think through problems using focused, guiding questions. |
| **Fact Checker** | Separates solid evidence from guesswork and highlights missing proof. |
| **Planner** | Turns open-ended goals into clear, prioritized next steps. |
| **Big Picture** | Zooms out to connect choices with values and long-term perspective. |
| **Systems Thinker** | Maps incentives, feedback loops, and downstream ripple effects. |

You can also **create custom modes** with your own name, icon, accent color, reply length, and guidelines.

---

## Highlights

- **Vertical Mode Carousel** — Browse and launch modes from a full-screen scroll wheel with instant keyboard and touch support.
- **Minimal Robotic Interface** — Obsidian dark theme with `Orbitron` display headings, `Chakra Petch` body copy, chamfered edges, and a transparent centered icon navbar.
- **Built-in Guide & Slash Commands** — Open the quick guide from the top bar or type `/` inside chat to switch modes, create a new mode, or clear a thread.
- **Real-Time Streaming & Clear Errors** — Powered by the `@google/genai` Interactions API (`gemini-helium`) with strict request timeouts, stop/regenerate controls, and one-click retry on failure.
- **Local History & Export** — Conversations save in your browser with live search, deletion confirmation, and one-click **Markdown** (`.md`) or **JSON** (`.json`) exports.
- **Response Speed Control** — Switch between **Quick** and **Balanced** response speeds from Settings (accessible at the bottom of the History drawer).

---

## Architecture

Synapse AI uses a **Vite + React** frontend paired with **self-contained Vercel serverless functions**:

```text
/src            Frontend app (React, TypeScript, Tailwind CSS, Motion, react-icons)
/api            Self-contained serverless endpoints (no local relative imports)
  chat.ts       POST /api/chat   — Streaming Gemini Flash SSE handler with timeouts
  health.ts     GET  /api/health — Readiness check (never exposes secrets)
/server.ts      Express dev server mounting the exact same /api handlers + Vite middleware
/public         Static assets (app icon, README banner)
vercel.json     Serverless function timeout configuration (maxDuration: 60)
```

---

## Local Development

**1. Install dependencies**

```bash
npm install
```

**2. Configure environment variables**

Create a `.env` file in the project root (see `.env.example`):

```env
GEMINI_API_KEY=your_gemini_api_key
```

**3. Start the dev server**

```bash
npm run dev
```

The app runs locally at `http://localhost:3000`.

---

## Deploy to Vercel

1. Push this repository to GitHub and import it into Vercel.
2. Confirm the project settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
4. Deploy. All `/api/*` endpoints execute directly as independent serverless functions.

---

<div align="center">

Built with **React** · **Vite** · **Tailwind CSS** · **Gemini API**

</div>
