# PromptStudio

PromptStudio is a Next.js app for AI creators who need stronger visual prompts quickly. It can reverse-engineer prompts from uploaded media or public media URLs, and it can generate polished prompt variations from a simple idea.

## Screenshots

![PromptStudio media extractor](public/screenshots/promptstudio-extractor.png)

![PromptStudio prompt generator](public/screenshots/promptstudio-generator.png)

## Features

- Media prompt extraction from image/video uploads
- Public image/video URL analysis
- Prompt generation from a short creative idea
- Three distinct prompt options for each concept
- Copy-to-clipboard actions for generated output
- Responsive glass-style interface
- Gemini API integration through Next.js Route Handlers

## Tech Stack

- Next.js 16 App Router
- React 19
- Google Gen AI SDK
- CSS Modules
- ESLint

## Project Structure

```text
prompt-studio/
├── public/
│   └── screenshots/
│       ├── promptstudio-extractor.png
│       └── promptstudio-generator.png
├── src/
│   └── app/
│       ├── api/
│       │   ├── extract/route.js
│       │   └── generate/route.js
│       ├── globals.css
│       ├── layout.js
│       ├── page.js
│       └── page.module.css
├── .env.example
├── package.json
└── README.md
```

## Getting Started

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

Add your Gemini API key:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

Run the development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Available Scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
```

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Google Gemini API key used by the extract and generate API routes. |

## API Routes

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/extract` | `POST` | Accepts `url` or base64 `fileData`, analyzes the media, and returns extracted and generated prompts. |
| `/api/generate` | `POST` | Accepts an `idea` string and returns three advanced prompt options. |

## Deployment

This project can be deployed on Vercel or any host that supports Next.js. Set `GEMINI_API_KEY` in the deployment environment before publishing.
