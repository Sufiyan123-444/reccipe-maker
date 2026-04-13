import { useState } from 'react'
import { rankRecipesByIntent } from '../ai/recommendationEngine'

const STARTER_PROMPTS = [
  'I have chicken, onion, and tomatoes. Need a quick dinner.',
  'I want something spicy, comforting, and protein rich.',
  'Find me a light meal with vegetables and fresh flavor.',
]

export function AIPantryPanel({ recipes, onPickRecipe }) {
  const [intent, setIntent] = useState('')
  const [matches, setMatches] = useState([])
  const [notice, setNotice] = useState('')
  const [isThinking, setIsThinking] = useState(false)

  const samplePrompt = STARTER_PROMPTS[0]

  const runAssistant = () => {
    if (!intent.trim()) {
      setNotice('Describe your ingredients or craving first.')
      setMatches([])
      return
    }

    if (!recipes.length) {
      setNotice('Load recipes first, then I can rank the best matches.')
      setMatches([])
      return
    }

    setIsThinking(true)

    const ranked = rankRecipesByIntent(intent, recipes, 4)

    setMatches(ranked)
    setNotice(ranked.length ? '' : 'No strong match found. Try a simpler prompt.')
    setIsThinking(false)
  }

  return (
    <aside className="ai-panel">
      <div className="section-head">
        <h2>AI Pantry Match</h2>
        <p>Ranks recipes using ingredient and intent signals.</p>
      </div>

      <textarea
        className="ai-input"
        value={intent}
        onChange={(event) => setIntent(event.target.value)}
        placeholder={samplePrompt}
      />

      <div className="chip-row">
        {STARTER_PROMPTS.map((prompt, index) => (
          <button
            key={prompt}
            type="button"
            className="chip"
            onClick={() => setIntent(prompt)}
          >
            Example {index + 1}
          </button>
        ))}
      </div>

      <button type="button" className="primary-button full" onClick={runAssistant}>
        {isThinking ? 'Thinking...' : 'Find AI Matches'}
      </button>

      {notice ? <p className="notice">{notice}</p> : null}

      <ul className="ai-match-list">
        {matches.map((match) => (
          <li key={match.recipe.id} className="ai-match-item">
            <div>
              <p className="score">Match {match.score}%</p>
              <h3>{match.recipe.name}</h3>
              <p>
                {match.reasons.length
                  ? `Signals: ${match.reasons.join(', ')}`
                  : 'Signals: overall profile fit'}
              </p>
            </div>

            <button
              type="button"
              className="ghost-button"
              onClick={() => onPickRecipe(match.recipe)}
            >
              Open
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
