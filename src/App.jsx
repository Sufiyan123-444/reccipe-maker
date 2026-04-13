import { useEffect, useMemo, useState } from 'react'
import {
  fetchCategories,
  fetchMealById,
  fetchRandomMeal,
  filterMealsByCategory,
  searchMealsByName,
} from './api/mealDb'
import { AIPantryPanel } from './components/AIPantryPanel'
import { RecipeCard } from './components/RecipeCard'
import { RecipeModal } from './components/RecipeModal'
import { useLocalStorage } from './hooks/useLocalStorage'
import './App.css'

const DEFAULT_SEED_QUERY = 'chicken'

function compactMeal(meal) {
  return {
    id: meal.id,
    name: meal.name,
    thumbnail: meal.thumbnail,
    category: meal.category,
    area: meal.area,
    instructions: meal.instructions,
    source: meal.source,
    youtube: meal.youtube,
    ingredients: meal.ingredients,
  }
}

function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [categories, setCategories] = useState([])
  const [recipes, setRecipes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedRecipe, setSelectedRecipe] = useState(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)

  const [favoriteMeals, setFavoriteMeals] = useLocalStorage(
    'recipe-ai-favorites',
    [],
  )

  const hfApiKey = import.meta.env.VITE_HF_API_KEY || ''

  const favoriteIds = useMemo(
    () => new Set(favoriteMeals.map((meal) => meal.id)),
    [favoriteMeals],
  )

  useEffect(() => {
    let cancelled = false

    const loadCategories = async () => {
      try {
        const loadedCategories = await fetchCategories()

        if (!cancelled) {
          setCategories(loadedCategories)
        }
      } catch {
        if (!cancelled) {
          setCategories([])
        }
      }
    }

    loadCategories()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    const timer = setTimeout(async () => {
      setLoading(true)
      setError('')

      try {
        let nextRecipes = []
        const cleanQuery = query.trim()

        if (cleanQuery) {
          nextRecipes = await searchMealsByName(cleanQuery)
        } else if (category !== 'All') {
          nextRecipes = await filterMealsByCategory(category)
        } else {
          nextRecipes = await searchMealsByName(DEFAULT_SEED_QUERY)
        }

        if (cleanQuery && category !== 'All') {
          nextRecipes = nextRecipes.filter((meal) => meal.category === category)
        }

        if (!cancelled) {
          setRecipes(nextRecipes)
        }
      } catch (fetchError) {
        if (!cancelled) {
          setError(
            fetchError?.message ||
              'Could not load recipes. Please try again in a moment.',
          )
          setRecipes([])
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }, 320)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [category, query])

  const handleToggleFavorite = (meal) => {
    setFavoriteMeals((current) => {
      const exists = current.some((item) => item.id === meal.id)

      if (exists) {
        return current.filter((item) => item.id !== meal.id)
      }

      return [compactMeal(meal), ...current].slice(0, 18)
    })
  }

  const handleSelectRecipe = async (meal) => {
    const hasFullDetails = Boolean(meal.instructions && meal.ingredients?.length)

    if (hasFullDetails) {
      setSelectedRecipe(meal)
      return
    }

    setIsDetailLoading(true)

    try {
      const fullRecipe = await fetchMealById(meal.id)
      setSelectedRecipe(fullRecipe || meal)
    } catch {
      setSelectedRecipe(meal)
    } finally {
      setIsDetailLoading(false)
    }
  }

  const handleRandomRecipe = async () => {
    try {
      setError('')
      const recipe = await fetchRandomMeal()

      if (recipe) {
        setSelectedRecipe(recipe)
      }
    } catch {
      setError('Random recipe is temporarily unavailable.')
    }
  }

  return (
    <div className="app-shell">
      <div className="bg-orb orb-left" aria-hidden="true"></div>
      <div className="bg-orb orb-right" aria-hidden="true"></div>

      <header className="hero-panel reveal">
        <p className="eyebrow">Free API + AI Features</p>
        <h1>FlavorPilot Recipe Studio</h1>
        <p>
          Explore meals from around the world, save favorites, and use AI tools
          to match recipes with your pantry and goals.
        </p>

        <div className="control-row">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search meals by name"
            aria-label="Search recipes by name"
          />

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="primary-button"
            onClick={handleRandomRecipe}
          >
            Surprise Me
          </button>
        </div>

        <p className="small-note">
          AI Chef Coach works offline by default and can use hosted inference if
          VITE_HF_API_KEY is configured.
        </p>
      </header>

      {favoriteMeals.length ? (
        <section className="favorites-panel reveal">
          <div className="section-head">
            <h2>Saved Favorites</h2>
            <p>{favoriteMeals.length} recipes</p>
          </div>

          <div className="favorites-strip">
            {favoriteMeals.map((meal) => (
              <button
                key={meal.id}
                type="button"
                className="favorite-pill"
                onClick={() => handleSelectRecipe(meal)}
              >
                <img src={meal.thumbnail} alt={meal.name} />
                <span>{meal.name}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <section className="content-grid">
        <div className="recipes-pane reveal">
          <div className="section-head">
            <h2>{loading ? 'Loading recipes...' : 'Recipe Explorer'}</h2>
            <p>
              {loading ? 'Contacting TheMealDB...' : `${recipes.length} results`}
            </p>
          </div>

          {error ? <p className="error-banner">{error}</p> : null}

          {!loading && !recipes.length && !error ? (
            <p className="empty-state">
              No recipes matched this search. Try another keyword or category.
            </p>
          ) : null}

          <div className="recipe-grid">
            {recipes.map((meal, index) => (
              <RecipeCard
                key={meal.id}
                recipe={meal}
                isFavorite={favoriteIds.has(meal.id)}
                onToggleFavorite={handleToggleFavorite}
                onSelect={handleSelectRecipe}
                animationDelay={index * 70}
              />
            ))}
          </div>
        </div>

        <AIPantryPanel recipes={recipes} onPickRecipe={handleSelectRecipe} />
      </section>

      {isDetailLoading ? (
        <p className="floating-status">Loading full recipe details...</p>
      ) : null}

      <RecipeModal
        key={selectedRecipe ? selectedRecipe.id : 'modal'}
        open={Boolean(selectedRecipe)}
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onToggleFavorite={handleToggleFavorite}
        isFavorite={selectedRecipe ? favoriteIds.has(selectedRecipe.id) : false}
        hfApiKey={hfApiKey}
      />
    </div>
  )
}

export default App
