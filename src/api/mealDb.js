const BASE_URL = 'https://www.themealdb.com/api/json/v1/1'

async function request(endpoint) {
  const response = await fetch(`${BASE_URL}${endpoint}`)

  if (!response.ok) {
    throw new Error('Unable to reach the recipe service right now.')
  }

  return response.json()
}

export function extractIngredients(meal) {
  const ingredients = []

  for (let index = 1; index <= 20; index += 1) {
    const name = meal[`strIngredient${index}`]?.trim()
    const measure = meal[`strMeasure${index}`]?.trim()

    if (name) {
      ingredients.push({
        name,
        measure: measure || '',
      })
    }
  }

  return ingredients
}

export function normalizeMeal(meal, fallbackCategory = '') {
  if (!meal) {
    return null
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    thumbnail: meal.strMealThumb,
    category: meal.strCategory || fallbackCategory || '',
    area: meal.strArea || '',
    instructions: meal.strInstructions || '',
    source: meal.strSource || '',
    youtube: meal.strYoutube || '',
    ingredients: extractIngredients(meal),
  }
}

export async function fetchCategories() {
  const data = await request('/list.php?c=list')
  return data.meals?.map((item) => item.strCategory) ?? []
}

export async function searchMealsByName(query) {
  const data = await request(`/search.php?s=${encodeURIComponent(query)}`)
  return (data.meals ?? []).map((meal) => normalizeMeal(meal)).filter(Boolean)
}

export async function filterMealsByCategory(category) {
  const data = await request(`/filter.php?c=${encodeURIComponent(category)}`)
  return (data.meals ?? [])
    .map((meal) => normalizeMeal(meal, category))
    .filter(Boolean)
}

export async function fetchMealById(id) {
  const data = await request(`/lookup.php?i=${encodeURIComponent(id)}`)
  const meal = data.meals?.[0]
  return meal ? normalizeMeal(meal) : null
}

export async function fetchRandomMeal() {
  const data = await request('/random.php')
  const meal = data.meals?.[0]
  return meal ? normalizeMeal(meal) : null
}
