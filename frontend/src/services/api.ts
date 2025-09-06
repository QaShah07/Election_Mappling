import axios from 'axios';
import { BoothData, Alert } from '../types/voting';

// Use the same protocol as the current page to avoid mixed content issues
const API_BASE_URL = `${window.location.protocol}//localhost:8000/api`;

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
          booth_number: 1,
          manual_vote_count: 150,
          image_vote_count: 145,
          timeframe: '07:00-07:30',
          timestamp: new Date().toISOString(),
          total_eligible_voters: 500,
        },
        {
          id: 2,
          name: 'Jane Smith',
          contact: '9876543211',
          location: 'School Building B',
          booth_number: 2,
          manual_vote_count: 200,
          image_vote_count: 210,
          timeframe: '09:00-09:30',
          timestamp: new Date().toISOString(),
          total_eligible_voters: 600,
        },
        {
          id: 3,
          name: 'Raj Kumar',
          contact: '9876543212',
          location: 'Government School C',
          booth_number: 3,
          manual_vote_count: 180,
          image_vote_count: 175,
          timeframe: '13:00-13:30',
          timestamp: new Date().toISOString(),
          total_eligible_voters: 550,
        },
        {
          id: 4,
          name: 'Priya Sharma',
          contact: '9876543213',
          location: 'Community Hall D',
          booth_number: 4,
          manual_vote_count: 220,
          image_vote_count: 235,
          timeframe: '15:30-16:00',
          timestamp: new Date().toISOString(),
          total_eligible_voters: 700,
        },
        {
          id: 5,
          name: 'Amit Singh',
          contact: '9876543214',
          location: 'Primary School E',
          booth_number: 5,
          manual_vote_count: 165,
          image_vote_count: 160,
          timeframe: '07:00-07:30',
          timestamp: new Date().toISOString(),
          total_eligible_voters: 480,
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
        booth_number: boothNumber,
        manual_vote_count: 150,
        image_vote_count: 145,
        timeframe: '07:00-07:30',
        timestamp: new Date().toISOString(),
        total_eligible_voters: 500,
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
          booth_number: 1,
          name: 'John Doe',
          contact: '9876543210',
          location: 'Community Center A',
          timestamp: new Date().toISOString(),
          manual_votes: 150,
          image_votes: 145,
          difference: 5,
          resolved: false,
        },
        {
          id: 2,
          booth_number: 2,
          name: 'Jane Smith',
          contact: '9876543211',
          location: 'School Building B',
          timestamp: new Date().toISOString(),
          manual_votes: 200,
          image_votes: 210,
          difference: -10,
          resolved: false,
        },
        {
          id: 3,
          booth_number: 4,
          name: 'Priya Sharma',
          contact: '9876543213',
          location: 'Community Hall D',
          timestamp: new Date().toISOString(),
          manual_votes: 220,
          image_votes: 235,
          difference: -15,
          resolved: false,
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