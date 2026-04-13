import { useEffect, useState } from 'react'
import { generateChefTip } from '../ai/chefAssistant'

export function RecipeModal({
  open,
  recipe,
  onClose,
  onToggleFavorite,
  isFavorite,
  hfApiKey,
}) {
  const [goal, setGoal] = useState('')
  const [tip, setTip] = useState('')
  const [tipNote, setTipNote] = useState('')
  const [isLoadingTip, setIsLoadingTip] = useState(false)

  useEffect(() => {
    if (!open) {
      return undefined
    }

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose, open])

  if (!open || !recipe) {
    return null
  }

  const handleGenerateTip = async () => {
    setIsLoadingTip(true)

    const result = await generateChefTip({
      recipe,
      goal,
      apiKey: hfApiKey,
    })

    setTip(result.text)
    setTipNote(result.note)
    setIsLoadingTip(false)
  }

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <section
        className="modal-panel"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <button type="button" className="close-button" onClick={onClose}>
          Close
        </button>

        <div className="modal-header">
          <img src={recipe.thumbnail} alt={recipe.name} className="modal-image" />

          <div>
            <p className="card-tag">{recipe.category || 'Global kitchen'}</p>
            <h2>{recipe.name}</h2>
            <p>{recipe.area ? `${recipe.area} cuisine` : 'Worldwide favorite'}</p>

            <button
              type="button"
              className={`favorite-inline ${isFavorite ? 'active' : ''}`}
              onClick={() => onToggleFavorite(recipe)}
            >
              {isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            </button>
          </div>
        </div>

        <div className="modal-columns">
          <div>
            <h3>Ingredients</h3>
            <ul className="ingredient-list">
              {recipe.ingredients?.length ? (
                recipe.ingredients.map((item) => (
                  <li key={`${item.name}-${item.measure}`}>
                    <span>{item.name}</span>
                    <span>{item.measure || 'as needed'}</span>
                  </li>
                ))
              ) : (
                <li>
                  <span>Ingredient details are unavailable for this recipe.</span>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3>Instructions</h3>
            <p className="instructions">
              {recipe.instructions ||
                'Step-by-step instructions are not available for this entry.'}
            </p>

            <div className="link-row">
              {recipe.source ? (
                <a href={recipe.source} target="_blank" rel="noreferrer">
                  Source
                </a>
              ) : null}

              {recipe.youtube ? (
                <a href={recipe.youtube} target="_blank" rel="noreferrer">
                  Video
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="ai-tip-box">
          <h3>AI Chef Coach</h3>
          <p>Ask for a goal and get tailored technique tips for this dish.</p>

          <div className="ai-tip-controls">
            <input
              type="text"
              value={goal}
              onChange={(event) => setGoal(event.target.value)}
              placeholder="Example: lower calories, more protein, kid friendly"
            />

            <button
              type="button"
              className="primary-button"
              onClick={handleGenerateTip}
              disabled={isLoadingTip}
            >
              {isLoadingTip ? 'Generating...' : 'Generate Tip'}
            </button>
          </div>

          {tip ? <p className="ai-tip-text">{tip}</p> : null}
          {tipNote ? <p className="tip-note">{tipNote}</p> : null}
        </div>
      </section>
    </div>
  )
}
