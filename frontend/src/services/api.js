
const API_BASE = import.meta.env.VITE_API_BASE || ''

async function handleResponse(response, fallbackMessage) {
  if (!response.ok) {
    let message = fallbackMessage

    try {
      const errorData = await response.json()
      message = errorData.detail || message
    } catch {
      // Use fallback message
    }

    throw new Error(message)
  }

  return response.json()
}

// Get all available job roles
export async function getRoles() {
  const response = await fetch(`${API_BASE}/api/roles`)

  return handleResponse(
    response,
    'Failed to fetch job roles'
  )
}

// Get skills for a selected role
export async function getRoleSkills(role) {
  const response = await fetch(
    `${API_BASE}/api/roles/${encodeURIComponent(role)}/skills`
  )

  return handleResponse(
    response,
    'Failed to fetch role skills'
  )
}

// Analyze student readiness
export async function analyzeSkills(role, known, whatif = []) {
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ role, known, whatif })
  })

  return handleResponse(
    response,
    'Failed to analyze skills'
  )
}

// Generate personalised learning roadmap
export async function getLearningPlan(role, known) {
  const response = await fetch(`${API_BASE}/api/plan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ role, known })
  })

  return handleResponse(
    response,
    'Failed to generate learning plan'
  )
}
