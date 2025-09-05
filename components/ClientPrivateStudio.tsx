/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { getInquiryById, getArtistProfile, addMessageToInquiry } from '../services/geminiService';
import { Inquiry, User, Artist } from '../types';
import Spinner from './Spinner';
import { XIcon, SparklesIcon, MailIcon, CurrencyDollarIcon, CalendarDaysIcon } from './icons/index';
import ChatPane from './ChatPane'; // Assuming ChatPane is adapted for both client/artist

interface ClientPrivateStudioProps {
  projectId: string;
  user: User;
  onBack: () => void;
}

const ClientPrivateStudio: React.FC<ClientPrivateStudioProps> = ({ projectId, user, onBack }) => {
    const [inquiry, setInquiry] = useState<Inquiry | null>(null);
    const [artist, setArtist] = useState<Artist | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const projectData = await getInquiryById(projectId);
                setInquiry(projectData);
                if (projectData) {
                    const artistProfile = await getArtistProfile(projectData.artistId);
                    setArtist(artistProfile);
                }
            } catch (error) {
                console.error("Failed to load project data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, [projectId]);

    const handleUpdateInquiry = (updatedInquiry: Inquiry) => {
        setInquiry(updatedInquiry);
    };

    if (isLoading) {
        return <div className="flex items-center justify-center h-full"><Spinner /></div>;
    }

    if (!inquiry || !artist) {
        return <div className="text-center p-8">Could not load project details. The link may be invalid or expired.</div>;
    }

    const totalPaid = inquiry.paymentRequests.filter(p => p.status === 'paid').reduce((sum, p) => sum + p.amount, 0);
    const totalPending = inquiry.paymentRequests.filter(p => p.status === 'pending').reduce((sum, p) => sum + p.amount, 0);

    return (
        <div className="w-full max-w-7xl mx-auto h-full flex flex-col bg-gray-900/40 border border-amber-500/10 rounded-xl shadow-2xl backdrop-blur-sm overflow-hidden">
            <header className="flex-shrink-0 p-4 sm:p-6 flex justify-between items-center gap-4 border-b border-amber-500/10 bg-black/20">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-100">Private Studio</h1>
                    <p className="text-gray-400">Your Project with {artist.artistName}</p>
                </div>
                <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Back to dashboard">
                    <XIcon className="w-6 h-6 text-gray-400" />
                </button>
            </header>

            <div className="flex-grow flex overflow-hidden">
                <main className="flex-1 flex flex-col overflow-hidden">
                   <ChatPane inquiry={inquiry} onMessageSent={handleUpdateInquiry} user={user} />
                </main>
                <aside className="w-1/3 flex-shrink-0 bg-black/20 border-l border-amber-500/10 p-4 sm:p-6 space-y-4 overflow-y-auto">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Project Status</h3>
                    
                    <div className="bg-gray-800/50 p-4 rounded-lg">
                        <p className="text-xs text-gray-400">Status</p>
                        <p className="font-semibold text-amber-400 capitalize">{inquiry.status.replace('_', ' ')}</p>
                    </div>

                     <div>
                        <p className="font-semibold text-gray-200 mb-2">Your Design Concept</p>
                        <div className="flex gap-2">
                           {inquiry.selectedTattooDataUrl ? 
                                <img src={inquiry.selectedTattooDataUrl} alt="Original Concept" className="w-full object-cover rounded-md" />
                            : <p className="text-sm text-gray-500">No design uploaded yet.</p>}
                        </div>
                    </div>
                    
                    <div className="border-t border-gray-700/50 pt-4 space-y-2">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Payments</h4>
                        {inquiry.paymentRequests.length > 0 ? (
                            <>
                                <div className="text-sm text-gray-300">Total Paid: <span className="font-bold text-green-400">${totalPaid.toFixed(2)}</span></div>
                                <div className="text-sm text-gray-300">Pending: <span className="font-bold text-yellow-400">${totalPending.toFixed(2)}</span></div>
                            </>
                        ) : (
                            <p className="text-sm text-gray-500">No payment requests yet.</p>
                        )}
                    </div>
                    
                    <div className="border-t border-gray-700/50 pt-4 space-y-2">
                        <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Sessions</h4>
                         {inquiry.sessions.length > 0 ? (
                            inquiry.sessions.map(session => (
                                <div key={session.id} className="text-sm text-gray-300 capitalize">{session.status}: {new Date(session.proposedDate).toLocaleDateString()}</div>
                            ))
                        ) : (
                            <p className="text-sm text-gray-500">No sessions scheduled.</p>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default ClientPrivateStudio;
