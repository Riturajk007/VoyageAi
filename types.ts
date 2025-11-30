
export interface MapGroundingChunk {
  uri: string;
  title: string;
  placeAnswerSources?: {
    reviewSnippets?: {
      snippet: string;
    }[];
  };
}

export interface GroundingMetadata {
  groundingChunks?: {
    maps?: MapGroundingChunk;
    web?: { uri: string; title: string };
  }[];
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isError?: boolean;
  groundingMetadata?: GroundingMetadata;
}

export interface User {
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface TripSavings {
  goal: number;
  current: number;
  currency: string;
}

export interface TripDetails {
  origin: string;
  destination: string;
  dates: string;
  preferences?: string;
}
