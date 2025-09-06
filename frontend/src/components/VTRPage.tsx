import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Users, TrendingUp, Clock } from 'lucide-react';
import { votingAPI } from '../services/api';
import { BoothData, VTRStats } from '../types/voting';

const VTRPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedBooth, setSelectedBooth] = useState<number | null>(null);
  const [boothData, setBoothData] = useState<BoothData | null>(null);
  const [availableBooths, setAvailableBooths] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAvailableBooths();
  }, []);

  useEffect(() => {
    if (selectedBooth) {
      fetchBoothData(selectedBooth);
    }
  }, [selectedBooth]);

  const fetchAvailableBooths = async () => {
    try {
      const booths = await votingAPI.getBoothData();
      setAvailableBooths(booths.map(booth => booth.booth_number).sort((a, b) => a - b));
    } catch (error) {
      console.error('Error fetching booth numbers:', error);
    }
  };

  const fetchBoothData = async (boothNumber: number) => {
    setLoading(true);
    try {
      const data = await votingAPI.getBoothById(boothNumber);
      setBoothData(data);
    } catch (error) {
      console.error('Error fetching booth data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: BoothData): VTRStats => {
    const totalVotes = data.manual_vote_count;
    const totalEligible = data.total_eligible_voters;
    const currentVoters = totalVotes;
    const remainingVoters = Math.max(0, totalEligible - totalVotes);

    return {
      totalVotes,
      currentVoters,
      remainingVoters,
      totalVotesRatio: totalEligible > 0 ? (totalVotes / totalEligible) * 100 : 0,
      currentVotersRatio: totalEligible > 0 ? (currentVoters / totalEligible) * 100 : 0,
      remainingVotersRatio: totalEligible > 0 ? (remainingVoters / totalEligible) * 100 : 0,
    };
  };

  const filteredBooths = availableBooths.filter(booth => 
    booth.toString().includes(searchTerm)
  );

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
                <Users className="h-8 w-8 text-blue-600 mr-3" />
                <h1 className="text-2xl font-bold text-gray-900">VTR - Voter Turnout Report</h1>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!selectedBooth ? (
          /* Booth Selection */
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Select Booth Number</h2>
            
            {/* Search */}
            <div className="mb-6">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search booth number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Booth Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
              {filteredBooths.map((boothNumber) => (
                <button
                  key={boothNumber}
                  onClick={() => setSelectedBooth(boothNumber)}
                  className="p-4 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center font-medium text-gray-700 hover:text-blue-700"
                >
                  Booth {boothNumber}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Booth Details */
          <div className="space-y-8">
            {/* Back Button */}
            <button
              onClick={() => setSelectedBooth(null)}
              className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Booth Selection
            </button>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : boothData ? (
              <>
                {/* Booth Information */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Booth {boothData.booth_number} Details
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center">
                      <div className="bg-blue-100 rounded-full p-3 mr-4">
                        <Users className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Name</p>
                        <p className="text-lg font-semibold text-gray-900">{boothData.name}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="bg-green-100 rounded-full p-3 mr-4">
                        <TrendingUp className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Contact Number</p>
                        <p className="text-lg font-semibold text-gray-900">{boothData.contact}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="bg-purple-100 rounded-full p-3 mr-4">
                        <Clock className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Location</p>
                        <p className="text-lg font-semibold text-gray-900">{boothData.location}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Voting Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {(() => {
                    const stats = calculateStats(boothData);
                    return (
                      <>
                        <div className="bg-white rounded-lg shadow-sm p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Total Votes</h3>
                            <div className="bg-blue-100 rounded-full p-2">
                              <TrendingUp className="h-5 w-5 text-blue-600" />
                            </div>
                          </div>
                          <div className="text-3xl font-bold text-blue-600 mb-2">
                            {stats.totalVotes.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {stats.totalVotesRatio.toFixed(1)}% of eligible voters
                          </div>
                          <div className="mt-4 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(stats.totalVotesRatio, 100)}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Current Voters</h3>
                            <div className="bg-green-100 rounded-full p-2">
                              <Users className="h-5 w-5 text-green-600" />
                            </div>
                          </div>
                          <div className="text-3xl font-bold text-green-600 mb-2">
                            {stats.currentVoters.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {stats.currentVotersRatio.toFixed(1)}% turnout
                          </div>
                          <div className="mt-4 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(stats.currentVotersRatio, 100)}%` }}
                            ></div>
                          </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm p-6">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold text-gray-900">Remaining Voters</h3>
                            <div className="bg-orange-100 rounded-full p-2">
                              <Clock className="h-5 w-5 text-orange-600" />
                            </div>
                          </div>
                          <div className="text-3xl font-bold text-orange-600 mb-2">
                            {stats.remainingVoters.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-500">
                            {stats.remainingVotersRatio.toFixed(1)}% pending
                          </div>
                          <div className="mt-4 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(stats.remainingVotersRatio, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Additional Information */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Additional Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Last Updated:</span>
                      <span className="ml-2 text-gray-600">
                        {new Date(boothData.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Time Frame:</span>
                      <span className="ml-2 text-gray-600">{boothData.timeframe}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Total Eligible Voters:</span>
                      <span className="ml-2 text-gray-600">{boothData.total_eligible_voters.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Manual Vote Count:</span>
                      <span className="ml-2 text-gray-600">{boothData.manual_vote_count.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">No data available for this booth.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VTRPage;