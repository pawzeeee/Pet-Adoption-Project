// Konfigurasi URL API yang otomatis menyesuaikan environment
export const getBaseUrl = () => {
  const hostname = window.location.hostname;
  
  // Jika dibuka di localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return import.meta.env.VITE_API_URL || 'http://localhost:8000';
  }
  
  // Jika dibuka di domain production (misalnya miumiu-petshop.my.id)
  return import.meta.env.VITE_PROD_API_URL || 'https://miumiu-petshop.my.id';
};

export const API_BASE_URL = getBaseUrl();
export const API_URL = `${API_BASE_URL}/api`;
export const STORAGE_URL = `${API_BASE_URL}/storage`;
