// API service for connecting to backend
const API_BASE_URL = 'http://localhost:3001/api';

// Helper function for API calls
async function apiCall(endpoint, options = {}) {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error('API Call Error:', error);
    throw error;
  }
}

// Tournaments API
export const tournamentsAPI = {
  getAll: () => apiCall('/tournaments'),
  getById: (id) => apiCall(`/tournaments/${id}`),
  create: (data) => apiCall('/tournaments', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/tournaments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiCall(`/tournaments/${id}`, { method: 'DELETE' }),
  getTeams: (id) => apiCall(`/tournaments/${id}/teams`),
};

// Teams API
export const teamsAPI = {
  getAll: () => apiCall('/teams'),
  getById: (id) => apiCall(`/teams/${id}`),
  create: (data) => apiCall('/teams', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/teams/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiCall(`/teams/${id}`, { method: 'DELETE' }),
};

// Referees API
export const refereesAPI = {
  getAll: () => apiCall('/referees'),
  getById: (id) => apiCall(`/referees/${id}`),
  create: (data) => apiCall('/referees', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/referees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiCall(`/referees/${id}`, { method: 'DELETE' }),
};

// Players API
export const playersAPI = {
  getAll: () => apiCall('/players'),
  getByTeam: (teamId) => apiCall(`/players/team/${teamId}`),
  create: (data) => apiCall('/players', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/players/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiCall(`/players/${id}`, { method: 'DELETE' }),
};

// Matches API
export const matchesAPI = {
  getAll: () => apiCall('/matches'),
  getById: (id) => apiCall(`/matches/${id}`),
  create: (data) => apiCall('/matches', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => apiCall(`/matches/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => apiCall(`/matches/${id}`, { method: 'DELETE' }),
};





