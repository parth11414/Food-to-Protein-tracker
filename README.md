# Food → Protein

Estimate today's protein intake from what you ate, using the Gemini API.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Add your Gemini API key. Open `.env` in the project root and fill in:

   ```
   VITE_GEMINI_API_KEY=your_key_here
   ```

   You can get a key at https://aistudio.google.com/apikey. See `.env.example` for reference.

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open the printed local URL in your browser.

## How it works

- Fill in any of the four fields (Breakfast, Lunch, Dinner, Snacks) describing what you ate. Empty fields are skipped.
- Click **Calculate protein**. The app sends the meal descriptions to `gemini-2.5-flash`, asking it to estimate grams of protein per meal based on typical serving sizes.
- The response is parsed as JSON and rendered as a total (large, bold) with a per-meal breakdown underneath.
- If the request fails (e.g. missing/invalid API key, network issue), a plain error message is shown in the results area instead of breaking the page.

## Notes

- The API key is read from `import.meta.env.VITE_GEMINI_API_KEY` and is never hard-coded in source. `.env` is git-ignored.
- This app calls the Gemini API directly from the browser, so the API key will be visible in client-side network requests. That's fine for local/personal use; for a shared/deployed version, proxy the request through a backend instead.
