// Configurazione API per comunicare con il backend

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Funzione helper per gestire le richieste API
const fetchAPI = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_URL}${endpoint}`, config);
  
  if (!response.ok) {
    if (response.status === 401) {
      // Token scaduto o non valido
      localStorage.removeItem('token');
      localStorage.removeItem('currentUser');
      window.location.href = '/';
    }
    const error = await response.json();
    throw new Error(error.error || 'Errore nella richiesta');
  }

  return response.json();
};

// ============================================
// API AUTENTICAZIONE
// ============================================

export const authAPI = {
  login: async (username, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    
    if (!response.ok) {
      throw new Error('Credenziali non valide');
    }
    
    const data = await response.json();
    localStorage.setItem('token', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    return data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
  }
};

// ============================================
// API USERS
// ============================================

export const usersAPI = {
  getAll: () => fetchAPI('/users'),
  create: (userData) => fetchAPI('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  update: (id, userData) => fetchAPI(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  }),
  delete: (id) => fetchAPI(`/users/${id}`, { method: 'DELETE' }),
};

// ============================================
// API CLIENTI
// ============================================

export const clientiAPI = {
  getAll: () => fetchAPI('/clienti'),
  create: (clienteData) => fetchAPI('/clienti', {
    method: 'POST',
    body: JSON.stringify(clienteData),
  }),
  update: (id, clienteData) => fetchAPI(`/clienti/${id}`, {
    method: 'PUT',
    body: JSON.stringify(clienteData),
  }),
  delete: (id) => fetchAPI(`/clienti/${id}`, { method: 'DELETE' }),
};

// ============================================
// API MEZZI
// ============================================

export const mezziAPI = {
  getAll: () => fetchAPI('/mezzi'),
  create: (mezzoData) => fetchAPI('/mezzi', {
    method: 'POST',
    body: JSON.stringify(mezzoData),
  }),
  update: (id, mezzoData) => fetchAPI(`/mezzi/${id}`, {
    method: 'PUT',
    body: JSON.stringify(mezzoData),
  }),
  delete: (id) => fetchAPI(`/mezzi/${id}`, { method: 'DELETE' }),
};

// ============================================
// API AUTISTI
// ============================================

export const autistiAPI = {
  getAll: () => fetchAPI('/autisti'),
  create: (autistaData) => fetchAPI('/autisti', {
    method: 'POST',
    body: JSON.stringify(autistaData),
  }),
  update: (id, autistaData) => fetchAPI(`/autisti/${id}`, {
    method: 'PUT',
    body: JSON.stringify(autistaData),
  }),
  delete: (id) => fetchAPI(`/autisti/${id}`, { method: 'DELETE' }),
};

// ============================================
// API PRODOTTI
// ============================================

export const prodottiAPI = {
  getAll: () => fetchAPI('/prodotti'),
  create: (prodottoData) => fetchAPI('/prodotti', {
    method: 'POST',
    body: JSON.stringify(prodottoData),
  }),
  update: (id, prodottoData) => fetchAPI(`/prodotti/${id}`, {
    method: 'PUT',
    body: JSON.stringify(prodottoData),
  }),
  delete: (id) => fetchAPI(`/prodotti/${id}`, { method: 'DELETE' }),
};

// ============================================
// API CONSEGNE
// ============================================

export const consegneAPI = {
  getAll: () => fetchAPI('/consegne'),
  create: (consegnaData) => fetchAPI('/consegne', {
    method: 'POST',
    body: JSON.stringify(consegnaData),
  }),
  update: (id, consegnaData) => fetchAPI(`/consegne/${id}`, {
    method: 'PUT',
    body: JSON.stringify(consegnaData),
  }),
  delete: (id) => fetchAPI(`/consegne/${id}`, { method: 'DELETE' }),
};

// ============================================
// API LISTINI PERSONALIZZATI
// ============================================

export const listiniAPI = {
  getByCliente: (clienteId) => fetchAPI(`/listini/${clienteId}`),
  save: (clienteId, prodotti) => fetchAPI('/listini', {
    method: 'POST',
    body: JSON.stringify({ clienteId, prodotti }),
  }),
};

// ============================================
// API REGISTRI KM
// ============================================

export const registriKmAPI = {
  getAll: () => fetchAPI('/registri-km'),
  create: (registroData) => fetchAPI('/registri-km', {
    method: 'POST',
    body: JSON.stringify(registroData),
  }),
};

// ============================================
// API HEALTH CHECK
// ============================================

export const healthAPI = {
  check: () => fetch(`${API_URL}/health`).then(r => r.json()),
};

export default {
  auth: authAPI,
  users: usersAPI,
  clienti: clientiAPI,
  mezzi: mezziAPI,
  autisti: autistiAPI,
  prodotti: prodottiAPI,
  consegne: consegneAPI,
  listini: listiniAPI,
  registriKm: registriKmAPI,
  health: healthAPI,
};
