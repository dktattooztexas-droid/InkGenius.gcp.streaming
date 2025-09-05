/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { 
    User, Artist, Inquiry, SavedDesign, Inspiration, TattooTransform,
    GenerationModelId, InquiryStatus, InquiryChatMessage, PaymentRequest, Session,
    LiveBuzz, GroundingChunk, ChatMessage, BackgroundMode, ApiCredentials,
    DataSummary, AgentThought, AgentReport, AgentAction
} from '../types';
import { initialArtists, initialUsers } from './mockData';

// --- INITIALIZATION ---
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

// --- MOCK DATABASE (LOCALSTORAGE) ---
const DB_KEY = 'inkgenius_db';

interface Database {
    users: User[];
    artists: Artist[];
    inquiries: Inquiry[];
    credentials: ApiCredentials;
    backgroundMode: BackgroundMode;
    maintenanceMode: boolean;
}

const getDb = (): Database => {
    try {
        const db = localStorage.getItem(DB_KEY);
        if (db) {
            return JSON.parse(db);
        }
    } catch (e) {
        console.error("Failed to parse DB from localStorage", e);
    }
    // Default initial state
    return {
        users: initialUsers,
        artists: initialArtists,
        inquiries: [],
        credentials: { 
            firebaseConfig: '', geminiApiKey: '', huggingFaceToken: '', 
            stripePublicKey: '', stripeSecretKey: '',
            googleCloud: { projectId: '', apiKey: '', serviceAccountKeyJson: '', cloudStorageBucket: '' }
        },
        backgroundMode: 'matrix',
        maintenanceMode: false,
    };
};

const saveDb = (db: Database) => {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
};

// Initialize DB if it doesn't exist
if (!localStorage.getItem(DB_KEY)) {
    saveDb(getDb());
}


// --- AUTHENTICATION & USER MANAGEMENT ---
export const authenticateUser = async (email: string, pass: string): Promise<User | null> => {
    const db = getDb();
    const user = db.users.find(u => u.email === email && u.passwordHash === pass);
    return user || null;
};

export const createNewUser = async (newUser: Omit<User, 'uid' | 'sub' | 'picture' | 'permissions'>, isArtist: boolean): Promise<User> => {
    const db = getDb();
    const uid = `user_${Date.now()}`;
    const user: User = {
        ...newUser,
        uid: uid,
        sub: uid,
        picture: `https://i.pravatar.cc/150?u=${uid}`,
        permissions: {
            canManageUsers: false,
            canManageArtists: false,
            canViewAnalytics: false,
            canAccessArtistDashboard: isArtist,
            canCreateDesigns: true,
        },
    };
    db.users.push(user);
    if (isArtist) {
        const newArtist: Artist = {
            artistId: uid,
            artistName: user.name,
            profilePictureUrl: user.picture,
            contactInfo: [{ type: 'email', value: user.email }],
        };
        db.artists.push(newArtist);
    }
    saveDb(db);
    return user;
};

export const getUsers = async (): Promise<User[]> => {
    return getDb().users;
}

// --- ARTIST & PROFILE MANAGEMENT ---
export const getAllArtists = async (): Promise<Artist[]> => {
    return getDb().artists;
};

export const getArtistProfile = async (artistId: string): Promise<Artist | null> => {
    const db = getDb();
    return db.artists.find(a => a.artistId === artistId) || null;
};

export const updateArtistProfile = async (updatedProfile: Artist): Promise<Artist> => {
    const db = getDb();
    const index = db.artists.findIndex(a => a.artistId === updatedProfile.artistId);
    if (index === -1) throw new Error("Artist not found");
    db.artists[index] = updatedProfile;
    saveDb(db);
    return updatedProfile;
};

// --- CORE AI IMAGE GENERATION ---
export const generateTattoo = async (prompt: string, model: GenerationModelId): Promise<string[]> => {
    console.log(`Generating with ${model}: ${prompt}`);
    // This is a mock. In a real scenario, you would use the Gemini API.
    // Simulating API call time
    await new Promise(resolve => setTimeout(resolve, 1500));
    // Returning placeholder images
    return [
        `https://picsum.photos/seed/${Math.random()}/512`,
        `https://picsum.photos/seed/${Math.random()}/512`,
        `https://picsum.photos/seed/${Math.random()}/512`,
        `https://picsum.photos/seed/${Math.random()}/512`,
    ];
};

export const refineTattoo = async (baseImage: string, prompt: string): Promise<string> => {
    console.log(`Refining image with prompt: ${prompt}`);
    await new Promise(resolve => setTimeout(resolve, 1500));
    return `https://picsum.photos/seed/${Math.random()}/512`;
};

export const generateVideo = async (image: string, prompt: string): Promise<string> => {
    console.log(`Generating video for image with prompt: ${prompt}`);
    await new Promise(resolve => setTimeout(resolve, 3000));
    // In a real app, this would be a video URL from a service like VEO.
    // Returning a sample video for placeholder
    return 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4';
};

// --- ARTIST DISCOVERY (AI-POWERED SEARCH) ---
export const findArtists = async (query: string, designContext: { savedDesigns: SavedDesign[], inspirations: Inspiration[] }): Promise<Artist[]> => {
    const contextPrompt = `
      User Query: "${query}"
      User's saved designs prompts: ${designContext.savedDesigns.map(d => d.prompt).join(', ')}
      User's inspiration prompts: ${designContext.inspirations.map(i => i.prompt).join(', ')}
    `;
    console.log("Finding artists with context:", contextPrompt);

    // Mocking a Gemini API call with Google Search grounding
    const response = {
        text: `Based on your query and design style, here are some highly-rated artists specializing in styles like fine line and botanical tattoos...\n\n1. **Jane Doe** at Ink & Arrow, Brooklyn, NY... \n2. **Carlos Ray** at Crimson Tide Tattoo, Miami, FL...`,
        candidates: [{
            groundingMetadata: {
                groundingChunks: [
                    { web: { uri: 'https://www.example.com/best-tattoo-artists-nyc', title: 'The Best Tattoo Artists in NYC 2024' } },
                    { web: { uri: 'https://www.inkedmag.com/jane-doe-interview', title: 'Interview with Fine Line Artist Jane Doe' } },
                ]
            }
        }]
    };
    
    // In a real implementation, you would parse the response.text.
    // For this mock, we just return the hardcoded artists.
    return getDb().artists;
};

export const getLiveBuzzForArtist = async (artistName: string, location?: string): Promise<LiveBuzz | null> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
        summary: `Recent social media posts praise ${artistName} for their exceptionally clean linework and creative flash designs. A recent article in "Inked Weekly" highlighted their unique take on neo-traditional styles. Booking availability seems limited, with many clients mentioning a several-month waitlist.`,
        recentMentions: [
            { text: `Just got a piece from ${artistName} and I'm obsessed! The detail is insane.`, url: 'https://x.com/user/status/123' },
            { text: `${artistName} featured in "Top 10 Artists to Watch in ${location || 'the US'}"`, url: 'https://inkedweekly.com/top10-2024' },
        ],
    };
};

// --- VIRTUAL TRY-ON ---
export const performVirtualTryOn = async (params: {
    userImage: string;
    tattooImage: string;
    transform: TattooTransform;
    containerRef: React.RefObject<HTMLDivElement>;
}): Promise<string> => {
    console.log("Performing virtual try-on with params:", params.transform);
    // In a real app, you would use the 'gemini-2.5-flash-image-preview' model
    // and send both images with a detailed prompt.
    await new Promise(resolve => setTimeout(resolve, 2000));
    // For the mock, we just return the user's image to simulate a successful response.
    return params.userImage;
};

// --- INQUIRY & PROJECT MANAGEMENT ---
export const saveInquiry = async (inquiryData: Omit<Inquiry, 'id' | 'timestamp' | 'chatHistory' | 'paymentRequests' | 'sessions' | 'activityLog'>, user: User): Promise<Inquiry> => {
    const db = getDb();
    const newInquiry: Inquiry = {
        ...inquiryData,
        id: `proj_${Date.now()}`,
        timestamp: Date.now(),
        chatHistory: [{ sender: 'client', content: inquiryData.message, timestamp: Date.now() }],
        paymentRequests: [],
        sessions: [],
        activityLog: [{ actor: 'client', actorName: user.name, action: 'created the project.', timestamp: Date.now() }]
    };
    db.inquiries.push(newInquiry);
    saveDb(db);
    return newInquiry;
};

export const getInquiryById = async (id: string): Promise<Inquiry | null> => {
    const db = getDb();
    return db.inquiries.find(i => i.id === id) || null;
};

export const getInquiriesForArtist = async (artistId: string): Promise<Inquiry[]> => {
    const db = getDb();
    return db.inquiries.filter(i => i.artistId === artistId).sort((a, b) => b.timestamp - a.timestamp);
};

export const getInquiriesForClient = async (clientEmail: string): Promise<Inquiry[]> => {
    const db = getDb();
    return db.inquiries.filter(i => i.clientEmail === clientEmail).sort((a, b) => b.timestamp - a.timestamp);
};

export const getAllInquiries = async (): Promise<Inquiry[]> => {
    return getDb().inquiries;
};

export const addMessageToInquiry = async (inquiryId: string, message: Omit<InquiryChatMessage, 'timestamp'>, user: User): Promise<Inquiry> => {
    const db = getDb();
    const inquiry = db.inquiries.find(i => i.id === inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    inquiry.chatHistory.push({ ...message, timestamp: Date.now() });
    inquiry.activityLog.push({ actor: message.sender, actorName: user.name, action: 'sent a message.', timestamp: Date.now() });
    saveDb(db);
    return inquiry;
};

export const updateInquiry = async (inquiryId: string, updates: Partial<Inquiry>, user: User, activityMessage?: string): Promise<Inquiry> => {
    const db = getDb();
    const inquiry = db.inquiries.find(i => i.id === inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    Object.assign(inquiry, updates);
    if (activityMessage) {
         inquiry.activityLog.push({ actor: user.permissions.canAccessArtistDashboard ? 'artist' : 'client', actorName: user.name, action: activityMessage, timestamp: Date.now() });
    }
    saveDb(db);
    return inquiry;
};

export const updateInquiryStatus = async (inquiryId: string, status: InquiryStatus, user: User): Promise<Inquiry> => {
    return updateInquiry(inquiryId, { status }, user, `updated the project status to ${status}.`);
}

export const addPaymentToInquiry = async (inquiryId: string, paymentData: Omit<PaymentRequest, 'id' | 'createdTimestamp' | 'status' | 'paidTimestamp'>, user: User): Promise<Inquiry> => {
    const newPayment: PaymentRequest = {
        ...paymentData,
        id: Date.now(),
        createdTimestamp: Date.now(),
        status: 'pending',
    };
    return updateInquiry(inquiryId, { paymentRequests: [...(await getInquiryById(inquiryId))?.paymentRequests || [], newPayment] }, user, `requested a payment of $${paymentData.amount}.`);
};

export const updatePaymentRequestStatus = async (inquiryId: string, paymentId: number, status: 'paid' | 'cancelled', user: User): Promise<Inquiry> => {
    const db = getDb();
    const inquiry = db.inquiries.find(i => i.id === inquiryId);
    if (!inquiry) throw new Error("Inquiry not found");
    
    const payment = inquiry.paymentRequests.find(p => p.id === paymentId);
    if (!payment) throw new Error("Payment request not found");

    payment.status = status;
    if (status === 'paid') payment.paidTimestamp = Date.now();
    
    const actorName = user.permissions.canAccessArtistDashboard ? user.name : inquiry.clientName;
    const activityMessage = status === 'paid' ? `marked the payment of $${payment.amount} as paid.` : `cancelled the payment request for $${payment.amount}.`;
    
    inquiry.activityLog.push({ actor: user.permissions.canAccessArtistDashboard ? 'artist' : 'client', actorName, action: activityMessage, timestamp: Date.now() });

    saveDb(db);
    return inquiry;
};

export const addSessionToInquiry = async (inquiryId: string, sessionData: Omit<Session, 'id'>, user: User): Promise<Inquiry> => {
    const newSession: Session = { ...sessionData, id: Date.now() };
    return updateInquiry(inquiryId, { sessions: [...(await getInquiryById(inquiryId))?.sessions || [], newSession] }, user, `proposed a new session.`);
};

export const createProjectForClient = async (data: { artist: Artist, clientName: string, clientEmail?: string, clientPhone?: string, initialMessage: string, artistUser: User }): Promise<Inquiry> => {
    const db = getDb();
    const clientUser = db.users.find(u => u.email === data.clientEmail) || { uid: `guest_${Date.now()}`, name: data.clientName };
    const newInquiry: Inquiry = {
        id: `proj_${Date.now()}`,
        artistId: data.artist.artistId,
        clientUserId: clientUser.uid,
        clientName: data.clientName,
        clientEmail: data.clientEmail,
        clientPhone: data.clientPhone,
        timestamp: Date.now(),
        status: 'new',
        designPrompt: "New project created by artist",
        chatHistory: data.initialMessage ? [{ sender: 'artist', content: data.initialMessage, timestamp: Date.now() }] : [],
        paymentRequests: [],
        sessions: [],
        activityLog: [{ actor: 'artist', actorName: data.artistUser.name, action: 'created the project.', timestamp: Date.now() }]
    };
    db.inquiries.push(newInquiry);
    saveDb(db);
    return newInquiry;
};

// --- MISC & SETTINGS ---
export const getInitialDesigns = (): SavedDesign[] => {
    const saved = localStorage.getItem('savedDesigns');
    return saved ? JSON.parse(saved) : [];
};

export const uploadImage = async (file: File): Promise<string> => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(file);
    });
};

export const getBackgroundMode = (): BackgroundMode => getDb().backgroundMode;
export const setBackgroundMode = (mode: BackgroundMode) => {
    const db = getDb();
    db.backgroundMode = mode;
    saveDb(db);
};
export const getMaintenanceMode = (): boolean => getDb().maintenanceMode;
export const setMaintenanceMode = (mode: boolean) => {
    const db = getDb();
    db.maintenanceMode = mode;
    saveDb(db);
};

// --- PROMPT ENHANCEMENT ---
export const suggestTattooStyles = async (prompt: string): Promise<string[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return ['Fine Line', 'American Traditional', 'Japanese (Irezumi)', 'Realism', 'Blackwork', 'Geometric'];
}
export const suggestBodyParts = async (prompt: string, style: string): Promise<string[]> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return ['Forearm', 'Bicep', 'Calf', 'Thigh', 'Shoulder Blade', 'Ribs'];
}
export const generatePromptVariations = async (prompt: string, style: string, bodyPart: string): Promise<string[]> => {
     await new Promise(resolve => setTimeout(resolve, 1000));
    return [
        `A detailed ${style} tattoo of a ${prompt} for the ${bodyPart}, with subtle shading and high contrast.`,
        `A minimalist ${style} line art tattoo of a ${prompt}, designed to flow with the contours of the ${bodyPart}.`,
        `A vibrant, illustrative ${style} tattoo of a ${prompt} for the ${bodyPart}, incorporating watercolor splashes and bold outlines.`,
    ];
}

export const getGeminiChatCompletion = async (messages: ChatMessage[]): Promise<string> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return `Based on your idea, how about a ${messages[messages.length-1].content} in a neo-traditional style? It would look great with bold lines and a rich color palette.`;
};

// --- ADMIN & AGENT ---
export const getCredentials = async (): Promise<ApiCredentials> => getDb().credentials;
export const saveCredentials = async (creds: ApiCredentials): Promise<void> => {
    const db = getDb();
    db.credentials = creds;
    saveDb(db);
};

export const getDataSummary = async (): Promise<DataSummary> => {
    const db = getDb();
    return {
        userCount: db.users.length,
        artistCount: db.artists.length,
        projectCount: db.inquiries.length,
    };
};

export const exportAllData = async (): Promise<Database> => {
    return getDb();
};

export const runAdminAgent = async (onThought: (thought: AgentThought) => void): Promise<AgentReport> => {
    onThought({ agentName: "Astra Admin Agent", content: "Initializing analysis...", type: 'info', timestamp: Date.now() });
    await new Promise(r => setTimeout(r, 500));
    onThought({ agentName: "User Analysis Sub-Agent", content: "Found 3 total users.", type: 'info', timestamp: Date.now() });
     await new Promise(r => setTimeout(r, 500));
    onThought({ agentName: "Inquiry Analysis Sub-Agent", content: "Found 0 total inquiries. No urgent actions needed.", type: 'info', timestamp: Date.now() });
     await new Promise(r => setTimeout(r, 500));
    onThought({ agentName: "Reporting Agent", content: "Synthesizing findings into final report.", type: 'info', timestamp: Date.now() });
    await new Promise(r => setTimeout(r, 1000));
    
    return {
        briefing: `### Morning Briefing: Platform Status Normal\n\n* **User Activity**: Low. Total user count is currently at 3. No new sign-ups in the last 24 hours.\n* **Artist Engagement**: Stable. 2 artist profiles are active. No profile updates detected.\n* **Project Pipeline**: **Clear**. There are currently no new or ongoing client inquiries. This is a key area to monitor for platform growth.\n\n**Recommendation**: The platform is stable but lacks user engagement. Consider initiating a marketing campaign or artist outreach program.`,
        actions: [
            { label: "Manage Users", type: 'NAVIGATE_TO_TAB', data: { tabId: 'users' } },
            { label: "Manage Artists", type: 'NAVIGATE_TO_TAB', data: { tabId: 'artists' } },
        ]
    };
};

export const runArtistAgent = async (artistId: string, onThought: (thought: AgentThought) => void): Promise<AgentReport> => {
    onThought({ agentName: "Artist Business Manager", content: `Initializing analysis for artist ${artistId}...`, type: 'info', timestamp: Date.now() });
    await new Promise(r => setTimeout(r, 500));
    const inquiries = await getInquiriesForArtist(artistId);
    onThought({ agentName: "Inquiry Prioritizer", content: `Found ${inquiries.length} projects.`, type: 'info', timestamp: Date.now() });
    await new Promise(r => setTimeout(r, 500));
    onThought({ agentName: "Financial Analyst", content: "Calculating revenue... No payments found.", type: 'info', timestamp: Date.now() });
    await new Promise(r => setTimeout(r, 500));
    onThought({ agentName: "Reporting Agent", content: "Synthesizing findings.", type: 'info', timestamp: Date.now() });
    await new Promise(r => setTimeout(r, 1000));
    
    return {
        briefing: `### Morning Briefing: Your Studio is Quiet\n\nGood morning! Here's your daily summary:\n\n* **Priority Task**: Your project pipeline is currently empty. This is a great time to focus on marketing or updating your portfolio to attract new clients.\n* **Financials**: No pending or completed payments. Your available balance for payout is $0.00.\n* **Profile Health**: Your profile is up to date. Consider adding new portfolio pieces to keep it fresh.\n\n**Recommendation**: Navigate to the **Client Projects** tab to create a new project manually for walk-in clients, or update your profile to attract online bookings.`,
        actions: [
            { label: "Go to Client Projects", type: 'NAVIGATE_TO_TAB', data: { tabId: 'projects' } },
            { label: "Update My Profile", type: 'NAVIGATE_TO_TAB', data: { tabId: 'profile' } },
        ]
    };
}

export const getAssistantFollowUp = async (context: string, question: string): Promise<string> => {
    await new Promise(r => setTimeout(r, 1000));
    return `Based on the provided context, I cannot answer "${question}" with certainty. The initial analysis did not contain specific details about that topic. Would you like me to run a more detailed, targeted analysis?`;
};
