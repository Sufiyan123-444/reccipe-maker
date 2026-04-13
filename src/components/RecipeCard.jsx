export function RecipeCard({
  recipe,
  isFavorite,
  onToggleFavorite,
  onSelect,
  animationDelay = 0,
}) {
  return (
    <article className="recipe-card" style={{ animationDelay: `${animationDelay}ms` }}>
      <button
        type="button"
        className={`favorite-button ${isFavorite ? 'active' : ''}`}
        onClick={() => onToggleFavorite(recipe)}
      >
        {isFavorite ? 'Saved' : 'Save'}
      </button>

      <button
        type="button"
        className="card-main"
        onClick={() => onSelect(recipe)}
        aria-label={`Open ${recipe.name}`}
      >
        <img src={recipe.thumbnail} alt={recipe.name} className="card-image" />

        <div className="card-copy">
          <p className="card-tag">{recipe.category || 'Global kitchen'}</p>
          <h3>{recipe.name}</h3>
          <p>{recipe.area ? `${recipe.area} style` : 'Tap to view full recipe'}</p>
        </div>
      </button>
    </article>
  )
}
