const HUGGING_FACE_ENDPOINT =
  'https://api-inference.huggingface.co/models/google/flan-t5-small'

function compactIngredients(recipe) {
  if (!recipe.ingredients?.length) {
    return 'unknown ingredients'
  }

  return recipe.ingredients
    .slice(0, 8)
    .map((item) => item.name)
    .join(', ')
}

function createPrompt(recipe, goal) {
  const safeGoal = goal?.trim() || 'balanced taste and easy prep'

  return `Recipe: ${recipe.name}. Main ingredients: ${compactIngredients(
    recipe,
  )}. User goal: ${safeGoal}. Give 3 concise cooking tips and one substitution idea.`
}

function createFallbackTip(recipe, goal) {
  const safeGoal = goal?.trim() || 'balanced flavor'
  const baseIngredient = recipe.ingredients?.[0]?.name || 'your main ingredient'

  return `For ${recipe.name}, focus on ${safeGoal}. Start by seasoning ${baseIngredient} early, cook in stages to build flavor depth, and finish with acid (lemon or vinegar) for brightness. If you want a lighter variation, swap part of the oil with broth and add extra vegetables.`
}

function parseGeneratedText(payload) {
  if (Array.isArray(payload)) {
    return payload[0]?.generated_text?.trim() || ''
  }

  if (payload && typeof payload === 'object') {
    return payload.generated_text?.trim() || ''
  }

  return ''
}

export async function generateChefTip({ recipe, goal, apiKey }) {
  const fallbackText = createFallbackTip(recipe, goal)

  if (!apiKey) {
    return {
      text: fallbackText,
      source: 'fallback',
      note: 'Add VITE_HF_API_KEY to enable hosted AI tips.',
    }
  }

  try {
    const response = await fetch(HUGGING_FACE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        inputs: createPrompt(recipe, goal),
        parameters: {
          max_new_tokens: 150,
          temperature: 0.7,
          return_full_text: false,
        },
      }),
    })

    const payload = await response.json()

    if (!response.ok || payload?.error) {
      return {
        text: fallbackText,
        source: 'fallback',
        note: 'Hosted model unavailable, showing offline AI guidance.',
      }
    }

    const text = parseGeneratedText(payload)

    if (!text) {
      return {
        text: fallbackText,
        source: 'fallback',
        note: 'Empty AI output, switched to offline guidance.',
      }
    }

    return {
      text,
      source: 'huggingface',
      note: 'Generated with Hugging Face free inference API.',
    }
  } catch {
    return {
      text: fallbackText,
      source: 'fallback',
      note: 'Network issue while calling AI API, using offline guidance.',
    }
  }
}
