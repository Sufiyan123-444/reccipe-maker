# FlavorPilot Recipe Studio

A React recipe application built with:

- Free recipe data from TheMealDB API.
- AI pantry matching (on-device ranking based on ingredient and intent signals).
- AI chef coaching with optional Hugging Face free inference API.

## Features

- Search recipes by name.
- Filter by category.
- Open a random recipe instantly.
- Save and reopen favorites (stored in browser localStorage).
- AI Pantry Match panel to rank recipe matches by prompt.
- Recipe detail modal with ingredients, instructions, links, and AI Chef Coach tips.

## API Choices

- Recipe API: TheMealDB (free, no key required).
- Optional hosted AI: Hugging Face Inference API (`google/flan-t5-small`).
- Offline fallback AI logic works even without a key.

## Local Setup

```bash
npm install
npm run dev
```

## Optional Hosted AI Key

Create a `.env` file in the project root:

```bash
VITE_HF_API_KEY=your_huggingface_api_key
```

If no key is provided, the app still works and uses offline AI guidance.

## Build

```bash
npm run build
```

## Upload to GitHub

```bash
git init -b main
git add .
git commit -m "Initial commit: FlavorPilot recipe app"
git remote add origin https://github.com/your-username/your-repo.git
git push -u origin main
```

If your Git version does not support `-b main`, run this instead:

```bash
git init
git branch -M main
```
