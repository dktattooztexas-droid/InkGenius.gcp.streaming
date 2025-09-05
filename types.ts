/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

// Core Types
export type View = 'start' | 'login' | 'designer' | 'finder' | 'tryOn' | 'gallery' | 'dashboard' | 'admin' | 'artistStudio' | 'clientStudio';

export type BackgroundMode = 'matrix' | 'nebula' | 'orbs' | 'off';

export type GenerationModelId = 'imagen-4.0-generate-001' | 'gemini-2.5-flash' | 'gemini-2.5-flash-image-preview';

// User & Permissions
export interface User {
  uid: string;
  sub: string;
  name: string;
  email: string;
  picture: string;
  passwordHash?: string; // For mock auth only
  permissions: {
    canManageUsers: boolean;
    canManageArtists: boolean;
    canViewAnalytics: boolean;
    canAccessArtistDashboard: boolean;
    canCreateDesigns: boolean;
  };
}

// Design & Inspiration
export interface TattooTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
  opacity: number;
}

export interface SavedDesign {
  id: number;
  prompt: string;
  finalImageDataUrl: string;
  tryOnImageDataUrl: string;
  transform: TattooTransform;
  timestamp: number;
}

export interface Inspiration {
  id: number;
  prompt?: string;
  imageDataUrl: string;
  timestamp: number;
}

// Artist & Discovery
export interface Artist {
  artistId: string;
  artistName: string;
  profilePictureUrl: string;
  studioName?: string;
  location?: string;
  specialties?: string[];
  styleDescription?: string;
  yearsExperience?: number;
  bookingStatus?: 'Books Open' | 'Books Closed' | 'Inquire for availability';
  ratingSummary?: string;
  portfolioImageUrls?: string[];
  contactInfo?: { type: string; value: string }[];
  phoneNumber?: string;
  depositAmount?: number;
}

export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface LiveBuzz {
    summary: string;
    recentMentions: {
        text: string;
        url: string;
    }[];
}

// Inquiry & Project Management (The Core "Project" Object)
export type InquiryStatus = 'new' | 'accepted' | 'declined' | 'info_requested' | 'completed';
export type InquirySender = 'client' | 'artist' | 'system';

export interface InquiryChatMessage {
  sender: InquirySender;
  content: string;
  timestamp: number;
}

export interface PaymentRequest {
  id: number;
  amount: number;
  description: string;
  type: 'deposit' | 'partial' | 'session' | 'full';
  status: 'pending' | 'paid' | 'cancelled';
  createdTimestamp: number;
  paidTimestamp?: number;
  dueDate?: number;
}

export interface Session {
  id: number;
  proposedDate: number;
  durationMinutes: number;
  cost: number;
  status: 'proposed' | 'confirmed' | 'completed' | 'cancelled';
}

export interface ActivityLog {
    timestamp: number;
    actor: InquirySender;
    actorName: string;
    action: string;
}

export interface Inquiry {
  id: string; // Unique project ID
  artistId: string;
  clientUserId: string;
  clientName: string;
  clientEmail?: string;
  clientPhone?: string;
  timestamp: number;
  status: InquiryStatus;
  designPrompt: string;
  finalImageDataUrl?: string;
  selectedTattooDataUrl?: string; // The original concept
  chatHistory: InquiryChatMessage[];
  paymentRequests: PaymentRequest[];
  sessions: Session[];
  activityLog: ActivityLog[];
}

// Chat & AI
export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  image?: string;
}

// Dashboard-specific
export type ArtistTabId = 'assistant' | 'projects' | 'profile' | 'payments';
export type AdminTabId = 'assistant' | 'users' | 'artists' | 'inquiries' | 'credentials' | 'controlPanel' | 'dataGathering';

// Payments & Payouts
export type PayoutMethod = 'paypal' | 'venmo' | 'cashapp' | 'bank';

export interface Payout {
    id: number;
    timestamp: number;
    amount: number;
    method: PayoutMethod;
    destination: string; // email, username, account# etc.
    status: 'pending' | 'completed' | 'failed';
}

// Admin
export interface ApiCredentials {
    firebaseConfig: string;
    geminiApiKey: string;
    huggingFaceToken: string;
    stripePublicKey: string;
    stripeSecretKey: string;
    googleCloud: {
        projectId: string;
        apiKey: string;
        serviceAccountKeyJson: string;
        cloudStorageBucket: string;
    };
}

export interface DataSummary {
    userCount: number;
    artistCount: number;
    projectCount: number;
}

// AI Agent Types
export interface AgentThought {
    agentName: string;
    content: string;
    type: 'info' | 'error' | 'success';
    timestamp: number;
}

export interface AgentAction {
    label: string;
    type: 'NAVIGATE_TO_TAB' | 'VIEW_INQUIRY_DETAIL' | 'SUGGEST_MESSAGE';
    data: { [key: string]: any };
}

export interface AgentReport {
    briefing: string;
    actions: AgentAction[];
}
