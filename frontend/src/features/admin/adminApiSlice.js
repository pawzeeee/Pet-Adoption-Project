import { API_URL } from '../../config/config';

// Function slice API admin
export const adminApi = {
  getStats: async () => {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}/admin/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });
    return response.json();
  }
};
