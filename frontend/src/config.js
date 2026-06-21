// API Configuration
// When deployed: set VITE_API_URL in Vercel environment variables
// When local: uses localhost:8000

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default API_URL;
