import axios from 'axios';

const API_URL = '/api/claims';

// Process claim (upload FNOL)
export const processClaim = async (file) => {
  const formData = new FormData();
  formData.append('document', file);

  const config = {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  };

  const response = await axios.post(`${API_URL}/process`, formData, config);
  return response.data;
};

// Get all claims
export const getClaims = async () => {
  const response = await axios.get(API_URL);
  return response.data;
};

// Get single claim
export const getClaim = async (id) => {
  const response = await axios.get(`${API_URL}/${id}`);
  return response.data;
};

// Update claim
export const updateClaim = async (id, data) => {
  const response = await axios.put(`${API_URL}/${id}`, data);
  return response.data;
};

// Delete claim
export const deleteClaim = async (id) => {
  const response = await axios.delete(`${API_URL}/${id}`);
  return response.data;
};

// Add note to claim
export const addNote = async (id, content) => {
  const response = await axios.post(`${API_URL}/${id}/notes`, { content });
  return response.data;
};

// Get stats (admin only)
export const getStats = async () => {
  const response = await axios.get(`${API_URL}/stats`);
  return response.data;
};
