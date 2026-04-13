const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'for',
  'from',
  'i',
  'in',
  'is',
  'it',
  'my',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'want',
  'with',
])

const CULINARY_SYNONYMS = {
  spicy: ['chili', 'pepper', 'curry', 'paprika', 'harissa'],
  creamy: ['milk', 'cream', 'butter', 'yogurt', 'cheese'],
  crunchy: ['fried', 'toasted', 'nuts', 'crispy'],
  quick: ['easy', 'simple', 'fast', 'minute'],
  healthy: ['grilled', 'salad', 'vegetable', 'light'],
  protein: ['chicken', 'beef', 'fish', 'egg', 'lentil', 'bean'],
  vegan: ['tofu', 'lentil', 'bean', 'vegetable'],
  comfort: ['stew', 'pie', 'bake', 'roast'],
}

function cleanToken(token) {
  return token.toLowerCase().replace(/[^a-z0-9]/g, '').trim()
}

function tokenize(text) {
  return text
    .split(/\s+/)
    .map((token) => cleanToken(token))
    .filter((token) => token && !STOP_WORDS.has(token))
}

function expandTokens(tokens) {
  const expanded = new Set(tokens)

  tokens.forEach((token) => {
    const synonyms = CULINARY_SYNONYMS[token]
    if (synonyms) {
      synonyms.forEach((word) => expanded.add(word))
    }
  })

  return [...expanded]
}

function recipeTokenSet(recipe) {
  const ingredients = recipe.ingredients?.map((item) => item.name).join(' ') ?? ''

  const combinedText = [
    recipe.name,
    recipe.category,
    recipe.area,
    ingredients,
    recipe.instructions,
  ]
    .join(' ')
    .toLowerCase()

  return new Set(tokenize(combinedText))
}

function ingredientTokenSet(recipe) {
  return new Set(
    tokenize(recipe.ingredients?.map((item) => item.name).join(' ') ?? ''),
  )
}

export function rankRecipesByIntent(intent, recipes, maxResults = 4) {
  const intentTokens = expandTokens(tokenize(intent))

  if (!intentTokens.length || !recipes.length) {
    return []
  }

  const uniqueIntentTokens = [...new Set(intentTokens)]

  return recipes
    .map((recipe) => {
      const tokens = recipeTokenSet(recipe)
      const ingredientTokens = ingredientTokenSet(recipe)
      const matchedTerms = []
      let score = 0

      uniqueIntentTokens.forEach((intentToken) => {
        if (ingredientTokens.has(intentToken)) {
          score += 3
          matchedTerms.push(intentToken)
          return
        }

        if (tokens.has(intentToken)) {
          score += 2
          matchedTerms.push(intentToken)
          return
        }

        const partialMatch = [...tokens].some(
          (token) => token.length > 4 && token.includes(intentToken),
        )

        if (partialMatch) {
          score += 1
          matchedTerms.push(intentToken)
        }
      })

      const normalizedScore = Math.min(
        99,
        Math.round((score / (uniqueIntentTokens.length * 3)) * 100),
      )

      return {
        recipe,
        score: normalizedScore,
        reasons: [...new Set(matchedTerms)].slice(0, 3),
      }
    })
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, maxResults)
}
