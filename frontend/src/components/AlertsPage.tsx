import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle, Phone, MapPin, Clock, Camera, Edit } from 'lucide-react';
import { votingAPI } from '../services/api';
import { Alert } from '../types/voting';

const AlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'active' | 'resolved'>('active');

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const alertsData = await votingAPI.getAlerts();
      setAlerts(alertsData);
    } catch (error) {
      console.error('Error fetching alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveAlert = async (alertId: number) => {
    try {
      await votingAPI.resolveAlert(alertId);
      setAlerts(alerts.map(alert => 
        alert.id === alertId ? { ...alert, resolved: true } : alert
      ));
    } catch (error) {
      console.error('Error resolving alert:', error);
    }
  };

  const activeAlerts = alerts.filter(alert => !alert.resolved);
  const resolvedAlerts = alerts.filter(alert => alert.resolved);
  const displayAlerts = selectedTab === 'active' ? activeAlerts : resolvedAlerts;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center">
              <button
                onClick={() => navigate('/')}
                className="mr-4 p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft className="h-6 w-6 text-gray-600" />
              </button>
              <div className="flex items-center">
                <AlertTriangle className="h-8 w-8 text-orange-600 mr-3" />
                <h1 className="text-2xl font-bold text-gray-900">Alert Details</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="bg-red-100 rounded-full p-3 mr-4">
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Active Alerts</p>
                <p className="text-3xl font-bold text-red-600">{activeAlerts.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-full p-3 mr-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Resolved Today</p>
                <p className="text-3xl font-bold text-green-600">{resolvedAlerts.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-full p-3 mr-4">
                <Edit className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Discrepancies</p>
                <p className="text-3xl font-bold text-blue-600">
                  {alerts.reduce((sum, alert) => sum + Math.abs(alert.difference), 0)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="border-b border-gray-200">
            <nav className="flex">
              <button
                onClick={() => setSelectedTab('active')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  selectedTab === 'active'
                    ? 'border-red-500 text-red-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Active Alerts ({activeAlerts.length})
              </button>
              <button
                onClick={() => setSelectedTab('resolved')}
                className={`py-4 px-6 text-sm font-medium border-b-2 ${
                  selectedTab === 'resolved'
                    ? 'border-green-500 text-green-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Resolved ({resolvedAlerts.length})
              </button>
            </nav>
          </div>

          {/* Alert List */}
          <div className="divide-y divide-gray-200">
            {displayAlerts.length === 0 ? (
              <div className="text-center py-12">
                <div className={`mx-auto mb-4 ${selectedTab === 'active' ? 'text-red-400' : 'text-green-400'}`}>
                  {selectedTab === 'active' ? (
                    <AlertTriangle className="h-12 w-12 mx-auto" />
                  ) : (
                    <CheckCircle className="h-12 w-12 mx-auto" />
                  )}
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {selectedTab === 'active' ? 'No Active Alerts' : 'No Resolved Alerts'}
                </h3>
                <p className="text-gray-500">
                  {selectedTab === 'active' 
                    ? 'Great! No vote mismatches detected.' 
                    : 'No alerts have been resolved yet.'}
                </p>
              </div>
            ) : (
              displayAlerts.map((alert) => (
                <div key={alert.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Alert Header */}
                      <div className="flex items-center mb-4">
                        <div className={`rounded-full p-2 mr-3 ${
                          alert.resolved ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          {alert.resolved ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-red-600" />
                          )}
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Booth {alert.boothNumber} - Vote Mismatch
                          </h3>
                          <p className={`text-sm ${
                            alert.resolved ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {alert.resolved ? 'Resolved' : 'Requires Attention'}
                          </p>
                        </div>
                      </div>

                      {/* Contact Information */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                        <div className="flex items-center">
                          <div className="bg-blue-100 rounded-full p-2 mr-3">
                            <Phone className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">{alert.name}</p>
                            <p className="text-sm text-gray-500">{alert.contact}</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <div className="bg-purple-100 rounded-full p-2 mr-3">
                            <MapPin className="h-4 w-4 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Location</p>
                            <p className="text-sm text-gray-500">{alert.location}</p>
                          </div>
                        </div>

                        <div className="flex items-center">
                          <div className="bg-orange-100 rounded-full p-2 mr-3">
                            <Clock className="h-4 w-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-700">Timestamp</p>
                            <p className="text-sm text-gray-500">
                              {new Date(alert.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Vote Comparison */}
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-3">Vote Count Comparison</h4>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="text-center">
                            <div className="flex items-center justify-center mb-2">
                              <Camera className="h-5 w-5 text-blue-600 mr-2" />
                              <span className="text-sm font-medium text-gray-700">Image Count</span>
                            </div>
                            <p className="text-2xl font-bold text-blue-600">{alert.imageVotes}</p>
                          </div>
                          
                          <div className="text-center">
                            <div className="flex items-center justify-center mb-2">
                              <Edit className="h-5 w-5 text-green-600 mr-2" />
                              <span className="text-sm font-medium text-gray-700">Manual Count</span>
                            </div>
                            <p className="text-2xl font-bold text-green-600">{alert.manualVotes}</p>
                          </div>
                          
                          <div className="text-center">
                            <div className="flex items-center justify-center mb-2">
                              <AlertTriangle className="h-5 w-5 text-red-600 mr-2" />
                              <span className="text-sm font-medium text-gray-700">Difference</span>
                            </div>
                            <p className="text-2xl font-bold text-red-600">
                              {Math.abs(alert.difference)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-gray-600 mb-4">
                        Discrepancy detected between AI-processed image vote count ({alert.imageVotes}) 
                        and manually entered vote count ({alert.manualVotes}). 
                        Please contact the booth official to verify and resolve this mismatch.
                      </p>
                    </div>

                    {/* Action Button */}
                    <div className="ml-6 flex-shrink-0">
                      {!alert.resolved ? (
                        <button
                          onClick={() => handleResolveAlert(alert.id)}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Mark Resolved
                        </button>
                      ) : (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          <span className="text-sm font-medium">Resolved</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertsPage;