import { useState } from 'react'
import { estimateProtein } from './gemini.js'

const MEAL_FIELDS = [
  { key: 'breakfast', label: 'Breakfast', placeholder: 'e.g. 2 eggs, toast, milk' },
  { key: 'lunch', label: 'Lunch', placeholder: 'e.g. dal, rice, chicken curry' },
  { key: 'dinner', label: 'Dinner', placeholder: 'e.g. paneer sabzi, roti' },
  { key: 'snacks', label: 'Snacks', placeholder: 'e.g. protein shake, banana' },
]

const MEAL_LABELS = MEAL_FIELDS.reduce((acc, f) => {
  acc[f.key] = f.label
  return acc
}, {})

export default function App() {
  const [meals, setMeals] = useState({ breakfast: '', lunch: '', dinner: '', snacks: '' })
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function handleChange(key, value) {
    setMeals((prev) => ({ ...prev, [key]: value }))
  }

  async function handleCalculate() {
    setStatus('loading')
    setError('')
    setResult(null)

    try {
      const estimate = await estimateProtein(meals)
      setResult(estimate)
      setStatus('done')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setStatus('error')
    }
  }

  const isLoading = status === 'loading'

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <h1>Food → Protein</h1>
          <p className="subtitle">Estimate today's protein intake from what you ate.</p>
        </header>

        <div className="fields">
          {MEAL_FIELDS.map((field) => (
            <div className="field" key={field.key}>
              <label htmlFor={field.key}>{field.label}</label>
              <textarea
                id={field.key}
                placeholder={field.placeholder}
                value={meals[field.key]}
                onChange={(e) => handleChange(field.key, e.target.value)}
                rows={3}
              />
            </div>
          ))}
        </div>

        <button className="calculate-btn" onClick={handleCalculate} disabled={isLoading}>
          {isLoading ? 'Calculating…' : 'Calculate protein'}
        </button>

        <div className="results" aria-live="polite">
          {status === 'error' && <p className="error-message">{error}</p>}

          {status === 'done' && result && (
            <>
              <div className="total">
                <span className="total-value">{Math.round(result.total)}</span>
                <span className="total-unit">g protein</span>
              </div>
              <ul className="breakdown">
                {MEAL_FIELDS.filter((f) => typeof result[f.key] === 'number').map((f) => (
                  <li key={f.key}>
                    <span className="breakdown-label">{MEAL_LABELS[f.key]}</span>
                    <span className="breakdown-value">{Math.round(result[f.key])} g</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
