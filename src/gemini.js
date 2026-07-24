const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent'

/**
 * Sends the four meal descriptions to the Gemini API and asks it to
 * estimate protein (in grams) per meal, plus a total.
 *
 * @param {{ breakfast: string, lunch: string, dinner: string, snacks: string }} meals
 * @returns {Promise<{ breakfast: number, lunch: number, dinner: number, snacks: number, total: number }>}
 */
export async function estimateProtein(meals) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY

  if (!apiKey) {
    throw new Error(
      'No Gemini API key found. Add VITE_GEMINI_API_KEY to your .env file and restart the dev server.'
    )
  }

  const filledMeals = Object.entries(meals).filter(([, value]) => value.trim().length > 0)

  if (filledMeals.length === 0) {
    throw new Error('Enter at least one meal before calculating.')
  }

  const mealLines = filledMeals
    .map(([meal, value]) => `${meal}: ${value.trim()}`)
    .join('\n')

  const prompt = `You are a nutrition estimation assistant. Based on the meals listed below, estimate the grams of protein for each meal using typical serving sizes for the foods described.

Meals:
${mealLines}

Only include keys for the meals listed above, plus a "total" key that is the sum of all included meals. Respond with ONLY a strict JSON object, no markdown formatting, no code fences, no explanation. Example shape:
{"breakfast": 12, "lunch": 25, "dinner": 20, "snacks": 8, "total": 65}

All values must be numbers (grams of protein, integers).`

  let response
  try {
    response = await fetch(`${API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
        },
      }),
    })
  } catch (err) {
    throw new Error('Could not reach the Gemini API. Check your connection and try again.')
  }

  if (!response.ok) {
    if (response.status === 400 || response.status === 403) {
      throw new Error('The Gemini API rejected the request. Check that your API key is valid.')
    }
    throw new Error(`Gemini API error (status ${response.status}). Please try again.`)
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('Received an unreadable response from the Gemini API.')
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text

  if (!text) {
    throw new Error('The Gemini API returned an empty response.')
  }

  let parsed
  try {
    const cleaned = text.trim().replace(/^```json\s*|^```\s*|```$/g, '')
    parsed = JSON.parse(cleaned)
  } catch {
    throw new Error('Could not parse the protein estimate. Please try again.')
  }

  if (typeof parsed.total !== 'number') {
    throw new Error('The protein estimate came back in an unexpected format.')
  }

  return parsed
}
