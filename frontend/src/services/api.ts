import axios from 'axios';
import { BoothData, Alert } from '../types/voting';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    console.log('Making API request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    console.log('API response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('Response error:', error.response?.status, error.config?.url, error.message);
    return Promise.reject(error);
  }
);

export const votingAPI = {
  // Fetch all booth data
  getBoothData: async (): Promise<BoothData[]> => {
    try {
      console.log('Fetching booth data...');
      const response = await api.get('/booths/');
      console.log('Booth data response:', response.data);
      
      // Handle both array and paginated responses
      const data = Array.isArray(response.data) ? response.data : response.data.results || [];
      return data;
    } catch (error) {
      console.error('Error fetching booth data:', error);
      // Return mock data for development
      return [
        {
          id: 1,
          name: 'John Doe',
          contact: '9876543210',
          location: 'Community Center A',
          boothNumber: 1,
          manualVoteCount: 150,
          imageVoteCount: 145,
          timeframe: '07:00-07:30',
          timestamp: new Date().toISOString(),
          totalEligibleVoters: 500,
        },
        {
          id: 2,
          name: 'Jane Smith',
          contact: '9876543211',
          location: 'School Building B',
          boothNumber: 2,
          manualVoteCount: 200,
          imageVoteCount: 210,
          timeframe: '09:00-09:30',
          timestamp: new Date().toISOString(),
          totalEligibleVoters: 600,
        },
      ];
    }
  },

  // Fetch specific booth data
  getBoothById: async (boothNumber: number): Promise<BoothData> => {
    try {
      console.log('Fetching booth data for booth:', boothNumber);
      const response = await api.get(`/booths/${boothNumber}/`);
      return response.data;
    } catch (error) {
      console.error('Error fetching booth data:', error);
      // Return mock data for development
      return {
        id: boothNumber,
        name: 'Mock Booth Officer',
        contact: '9876543210',
        location: 'Mock Location',
        boothNumber: boothNumber,
        manualVoteCount: 150,
        imageVoteCount: 145,
        timeframe: '07:00-07:30',
        timestamp: new Date().toISOString(),
        totalEligibleVoters: 500,
      };
    }
  },

  // Fetch alerts
  getAlerts: async (): Promise<Alert[]> => {
    try {
      console.log('Fetching alerts...');
      const response = await api.get('/alerts/');
      console.log('Alerts response:', response.data);
      
      // Handle both array and paginated responses
      const data = Array.isArray(response.data) ? response.data : response.data.results || [];
      return data;
    } catch (error) {
      console.error('Error fetching alerts:', error);
      // Return mock data for development
      return [
        {
          id: 1,
          boothNumber: 1,
          name: 'John Doe',
          contact: '9876543210',
          location: 'Community Center A',
          timestamp: new Date().toISOString(),
          manualVotes: 150,
          imageVotes: 145,
          difference: 5,
          resolved: false,
        },
        {
          id: 2,
          boothNumber: 2,
          name: 'Jane Smith',
          contact: '9876543211',
          location: 'School Building B',
          timestamp: new Date().toISOString(),
          manualVotes: 200,
          imageVotes: 210,
          difference: -10,
          resolved: true,
        },
      ];
    }
  },

  // Mark alert as resolved
  resolveAlert: async (alertId: number): Promise<void> => {
    try {
      await api.patch(`/alerts/${alertId}/resolve/`);
    } catch (error) {
      console.error('Error resolving alert:', error);
      // For development, just log the action
      console.log('Mock: Alert', alertId, 'marked as resolved');
    }
  },

  // Process image for vote counting (AI/ML endpoint)
  processVoteImage: async (imageFile: File): Promise<{ voteCount: number }> => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      const response = await api.post('/process-image/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Error processing image:', error);
      // Return mock data for development
      return { voteCount: Math.floor(Math.random() * 300) + 100 };
    }
  },

  // Submit booth data
  submitBoothData: async (data: Partial<BoothData>): Promise<BoothData> => {
    try {
      const response = await api.post('/booths/', data);
      return response.data;
    } catch (error) {
      console.error('Error submitting booth data:', error);
      throw error;
    }
  },
};