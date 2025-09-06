import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Users, Bell, TrendingUp } from 'lucide-react';
import { votingAPI } from '../services/api';
import { Alert, BoothData } from '../types/voting';
import AlertNotification from './AlertNotification';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [boothData, setBoothData] = useState<BoothData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
    // Set up polling for new data
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      setError(null);
      console.log('Fetching dashboard data...');
      
      const [alertsData, boothsData] = await Promise.all([
        votingAPI.getAlerts(),
        votingAPI.getBoothData()
      ]);
      
      console.log('Alerts data:', alertsData);
      console.log('Booths data:', boothsData);
      
      setAlerts(Array.isArray(alertsData) ? alertsData : []);
      setBoothData(Array.isArray(boothsData) ? boothsData : []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError('Failed to fetch dashboard data. Please check if the backend server is running.');
      // Set empty arrays as fallback
      setAlerts([]);
      setBoothData([]);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats safely
  const unresolvedAlerts = alerts.filter(alert => !alert.resolved);
  const totalVotes = boothData.reduce((sum, booth) => sum + (booth.manual_vote_count || 0), 0);
  const totalBooths = boothData.length;
  const resolvedAlerts = alerts.filter(alert => alert.resolved);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-red-100 rounded-full p-4 mx-auto mb-4 w-16 h-16 flex items-center justify-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-blue-600 mr-3" />
              <h1 className="text-2xl font-bold text-gray-900">Voting Monitoring Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Bell className="h-6 w-6 text-gray-600" />
                {unresolvedAlerts.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">
                    {unresolvedAlerts.length}
                  </span>
                )}
              </div>
              <span className="text-sm text-gray-600">
                Last updated: {new Date().toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Alert Notifications */}
      {unresolvedAlerts.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
          <div className="space-y-2">
            {unresolvedAlerts.slice(0, 3).map((alert) => (
              <AlertNotification key={alert.id} alert={alert} />
            ))}
            {unresolvedAlerts.length > 3 && (
              <div className="text-sm text-gray-600 text-center">
                +{unresolvedAlerts.length - 3} more alerts
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white overflow-hidden shadow-sm rounded-lg">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Total Votes</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalVotes.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Booths</p>
                  <p className="text-2xl font-semibold text-gray-900">{totalBooths}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Active Alerts</p>
                  <p className="text-2xl font-semibold text-gray-900">{unresolvedAlerts.length}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow-sm rounded-lg">
            <div className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Bell className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">Resolved Today</p>
                  <p className="text-2xl font-semibold text-gray-900">{resolvedAlerts.length}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* VTR Card */}
          <div 
            onClick={() => navigate('/vtr')}
            className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer border border-gray-200 hover:border-blue-300"
          >
            <div className="p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-blue-100 rounded-full p-4">
                  <Users className="h-12 w-12 text-blue-600" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 text-center mb-2">
                VTR (Voter Turnout Report)
              </h3>
              <p className="text-gray-600 text-center mb-4">
                View detailed voting statistics and turnout information for each booth
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Total Booths:</span>
                    <span className="font-medium ml-2">{totalBooths}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Total Votes:</span>
                    <span className="font-medium ml-2">{totalVotes.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Alert Details Card */}
          <div 
            onClick={() => navigate('/alerts')}
            className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer border border-gray-200 hover:border-orange-300"
          >
            <div className="p-8">
              <div className="flex items-center justify-center mb-6">
                <div className="bg-orange-100 rounded-full p-4">
                  <AlertTriangle className="h-12 w-12 text-orange-600" />
                </div>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 text-center mb-2">
                Alert Details
              </h3>
              <p className="text-gray-600 text-center mb-4">
                Monitor and manage voting discrepancies and alert notifications
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Active Alerts:</span>
                    <span className="font-medium ml-2 text-red-600">{unresolvedAlerts.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Resolved:</span>
                    <span className="font-medium ml-2 text-green-600">{resolvedAlerts.length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Debug Information (remove in production) */}
        {process.env.NODE_ENV === 'development' && (
          <div className="mt-8 bg-gray-100 rounded-lg p-4">
            <h4 className="font-medium text-gray-700 mb-2">Debug Info:</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>Alerts loaded: {alerts.length}</p>
              <p>Booths loaded: {boothData.length}</p>
              <p>API Base URL: http://localhost:8000/api</p>
              <p>Loading state: {loading ? 'true' : 'false'}</p>
              <p>Error state: {error || 'none'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;