/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
import { getInquiryById, getArtistProfile } from '../services/geminiService';
import { Inquiry, User, Artist } from '../types';
import Spinner from './Spinner';
import { XIcon, SparklesIcon, MailIcon, CurrencyDollarIcon, CalendarDaysIcon } from './icons/index';
import ChatPane from './ChatPane';
import PaymentManager from './PaymentManager';
import SessionManager from './SessionManager';
import ControlPanel from './ControlPanel';

interface ArtistPrivateStudioProps {
  projectId: string;
  user: User;
  onBack: () => void;
}

const ArtistPrivateStudio: React.FC<ArtistPrivateStudioProps> = ({ projectId, user, onBack }) => {
    const [inquiry, setInquiry] = useState<Inquiry | null>(null);
    const [artist, setArtist] = useState<Artist | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'chat' | 'studio' | 'manage'>('chat');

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
        return <div className="text-center p-8">Could not load project details.</div>;
    }

    const TabButton: React.FC<{ tabId: 'chat' | 'studio' | 'manage', label: string, icon: React.FC<{className?: string}> }> = ({ tabId, label, icon: Icon }) => (
         <button
            onClick={() => setActiveTab(tabId) }
            className={`flex items-center gap-2 py-3 px-4 font-semibold border-b-2 transition-all ${
                activeTab === tabId
                ? 'border-amber-400 text-amber-400' 
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
        >
            <Icon className="w-5 h-5"/>
            {label}
        </button>
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case 'chat':
                return <ChatPane inquiry={inquiry} onMessageSent={handleUpdateInquiry} user={user} />;
            case 'studio':
                return (
                    <div className="h-full flex flex-col p-4">
                        <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700/50 mb-4 flex-shrink-0">
                            <h3 className="font-bold text-amber-400">Collaborative AI Studio</h3>
                            <p className="text-sm text-gray-400">Use the studio to refine the client's design. Saved designs will update the project file.</p>
                        </div>
                        <ControlPanel
                            tattooPrompt={inquiry.designPrompt}
                            selectedTattoo={inquiry.selectedTattooDataUrl || null}
                            finalImage={inquiry.finalImageDataUrl || null}
                            isLoading={false}
                            setIsLoading={() => {}}
                            setTattooPrompt={() => {}}
                            setSelectedTattoo={() => {}}
                        />
                    </div>
                );
            case 'manage':
                return (
                    <div className="p-4 sm:p-6 space-y-6">
                        <PaymentManager inquiry={inquiry} onUpdate={handleUpdateInquiry} user={user} />
                        <div className="border-t border-gray-700/50"></div>
                        <SessionManager inquiry={inquiry} onUpdate={handleUpdateInquiry} user={user} />
                    </div>
                );
            default:
                return null;
        }
    }


    return (
        <div className="w-full max-w-7xl mx-auto h-full flex flex-col bg-gray-900/40 border border-amber-500/10 rounded-xl shadow-2xl backdrop-blur-sm overflow-hidden">
            <header className="flex-shrink-0 p-4 sm:p-6 flex justify-between items-center gap-4 border-b border-amber-500/10 bg-black/20">
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-100">Private Studio</h1>
                    <p className="text-gray-400">Project with {inquiry.clientName}</p>
                </div>
                <button onClick={onBack} className="p-2 rounded-full hover:bg-white/10 transition-colors" aria-label="Back to dashboard">
                    <XIcon className="w-6 h-6 text-gray-400" />
                </button>
            </header>

            <div className="flex-grow flex overflow-hidden">
                <main className="flex-1 flex flex-col overflow-hidden">
                    <div className="flex-shrink-0 px-6 border-b border-amber-500/10 bg-black/20 flex items-center gap-2">
                        <TabButton tabId="chat" label="Messages" icon={MailIcon} />
                        <TabButton tabId="studio" label="AI Studio" icon={SparklesIcon} />
                        <TabButton tabId="manage" label="Manage Project" icon={CalendarDaysIcon} />
                    </div>
                    <div className="flex-grow overflow-y-auto">
                        {renderTabContent()}
                    </div>
                </main>
                <aside className="w-1/4 flex-shrink-0 bg-black/20 border-l border-amber-500/10 p-4 sm:p-6 space-y-4 overflow-y-auto">
                    <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Project Details</h3>
                    <div>
                        <p className="font-semibold text-gray-200">Client</p>
                        <p className="text-gray-400 text-sm">{inquiry.clientName}</p>
                        <p className="text-gray-400 text-sm">{inquiry.clientEmail}</p>
                        <p className="text-gray-400 text-sm">{inquiry.clientPhone}</p>
                    </div>
                     <div>
                        <p className="font-semibold text-gray-200">Initial Prompt</p>
                        <p className="text-gray-400 text-sm italic">"{inquiry.designPrompt}"</p>
                    </div>
                    <div>
                        <p className="font-semibold text-gray-200 mb-2">Concept Images</p>
                        <div className="flex gap-2">
                           {inquiry.selectedTattooDataUrl && <img src={inquiry.selectedTattooDataUrl} alt="Original Concept" className="w-24 h-24 object-cover rounded-md" />}
                           {inquiry.finalImageDataUrl && <img src={inquiry.finalImageDataUrl} alt="Final Try-On" className="w-24 h-24 object-cover rounded-md" />}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default ArtistPrivateStudio;
