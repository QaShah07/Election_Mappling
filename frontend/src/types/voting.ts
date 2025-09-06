export interface BoothData {
  id: number;
  name: string;
  contact: string;
  location: string;
  boothNumber: number;
  manualVoteCount: number;
  imageVoteCount?: number;
  image?: string;
  timeframe: string;
  timestamp: string;
  totalEligibleVoters: number;
}

export interface Alert {
  id: number;
  boothNumber: number;
  name: string;
  contact: string;
  location: string;
  timestamp: string;
  manualVotes: number;
  imageVotes: number;
  difference: number;
  resolved: boolean;
}

export interface VTRStats {
  totalVotes: number;
  currentVoters: number;
  remainingVoters: number;
  totalVotesRatio: number;
  currentVotersRatio: number;
  remainingVotersRatio: number;
}