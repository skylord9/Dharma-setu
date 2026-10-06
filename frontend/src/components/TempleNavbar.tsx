import React, { useState } from 'react';
import { motion } from 'motion/react';
import { templeAudio } from '../utils/templeAudio';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { DharmaLogo } from './DharmaLogo';

interface TempleNavbarProps {
    onNavigate: (path: string) => void;
}

export const TempleNavbar: React.FC<TempleNavbarProps> = ({ onNavigate }) => {
    const { addToast } = useToast();
    const { currentUser } = useAuth();
    const { openModal } = useModal();
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    const handleRingBell = () => {
        setIsBellRinging(true);
        templeAudio.playTempleBell();
        addToast('🔔 घण्टानाद: May auspicious energy fill your space and dispel all negativities.', 'success');
        setTimeout(() => setIsBellRinging(false), 1400);
    };

    const handleToggleAudio = () => {
        const muted = templeAudio.toggleMute();
        setIsMuted(muted);
        addToast(muted ? '🔇 Temple Chimes Muted' : '🔔 Temple Chimes Active: Click the brass bell anytime for sacred resonance.', 'info');
    };

    return (
        <nav className="w-full bg-[#FAF5ED]/95 backdrop-blur-md border-b border-[#E8DFD0] sticky top-0 z-40 shadow-sm transition-all duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    {/* Brand Logo matching reference */}
                    <div 
                        onClick={() => onNavigate('/')} 
                        className="flex items-center gap-3 cursor-pointer group"
                    >
                        <DharmaLogo size="md" showGlow={true} />
                        <div>
                            <span className="font-cormorant text-2xl sm:text-3xl font-bold tracking-wide text-[#3E1212] group-hover:text-[#6B1717] transition-colors">
                                Dharma Setu
                            </span>
                            <span className="hidden sm:block text-[10px] tracking-[0.25em] uppercase text-[#8D6E63] font-semibold">
                                The Bridge Between Faith & Future
                            </span>
                        </div>
                    </div>

                    {/* Nav Links */}
                    <div className="hidden md:flex items-center gap-6 lg:gap-8">
                        <button
                            onClick={() => onNavigate('/')}
                            className="text-sm font-medium text-[#4A0E0E] hover:text-[#801C1C] transition-colors border-b-2 border-transparent hover:border-[#801C1C] py-1"
                        >
                            Home
                        </button>
                        <button
                            onClick={() => onNavigate('/divyaMarga')}
                            className="text-sm font-semibold text-[#D84315] hover:text-[#BF360C] transition-colors flex items-center gap-1.5 py-1 group"
                        >
                            <span className="w-2 h-2 rounded-full bg-[#FF5722] group-hover:animate-ping"></span>
                            Paroksha Seva
                        </button>
                        <button
                            onClick={() => onNavigate('/mart')}
                            className="text-sm font-semibold text-[#2E7D32] hover:text-[#1B5E20] transition-colors flex items-center gap-1.5 py-1 group"
                        >
                            <span className="w-2 h-2 rounded-full bg-[#00C853] group-hover:animate-ping"></span>
                            Dharma Mart
                        </button>
                        <button
                            onClick={() => onNavigate('/knowledge')}
                            className="text-sm font-semibold text-[#512DA8] hover:text-[#311B92] transition-colors flex items-center gap-1.5 py-1 group"
                        >
                            <span className="w-2 h-2 rounded-full bg-[#7C4DFF] group-hover:animate-ping"></span>
                            Dharma Vidya
                        </button>
                        <button
                            onClick={() => onNavigate('/temples')}
                            className="text-sm font-medium text-[#5D4037] hover:text-[#3E2723] transition-colors py-1"
                        >
                            Temples
                        </button>
                        <button
                            onClick={() => {
                                const el = document.getElementById('how-it-works');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }}
                            className="text-sm font-medium text-[#5D4037] hover:text-[#3E2723] transition-colors py-1"
                        >
                            How It Works
                        </button>
                    </div>

                    {/* Actions: Temple Bell + Get Started Button */}
                    <div className="flex items-center gap-3">
                        {/* Interactive Temple Bell button */}
                        <div className="relative">
                            {isBellRinging && (
                                <div className="absolute -inset-2 rounded-full border-2 border-amber-400/80 animate-bell-resonance pointer-events-none" />
                            )}
                            <button
                                onClick={handleRingBell}
                                title="Ring the Sacred Brass Temple Bell (Plays Authentic Chime)"
                                className={`p-2.5 rounded-full bg-[#F3EAD8] hover:bg-[#EBDDC5] text-[#8D6E63] hover:text-[#6B1717] border border-[#DFCBB0] shadow-sm transition-all relative group cursor-pointer ${
                                    isBellRinging ? 'animate-bell-ring text-amber-600 ring-2 ring-amber-400/60' : 'hover:scale-105 active:scale-95'
                                }`}
                            >
                                <span className="text-lg">🔔</span>
                                <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#3E1212] text-[#FFF8E7] text-[10px] px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-50">
                                    Ring Bell
                                </span>
                            </button>
                        </div>

                        {/* Mute/Sound toggle */}
                        <button
                            onClick={handleToggleAudio}
                            title={isMuted ? 'Unmute chimes' : 'Mute chimes'}
                            className="p-2 text-xs text-[#8D6E63] hover:text-[#4A0E0E]"
                        >
                            {isMuted ? '🔇' : '🔊'}
                        </button>

                        {/* Get Started Button matching reference deep maroon pill */}
                        {currentUser ? (
                            <button
                                onClick={() => onNavigate('/settings')}
                                className="btn-temple-maroon px-5 py-2 rounded-full text-xs font-semibold tracking-wide uppercase shadow-md flex items-center gap-2"
                            >
                                <span>{currentUser.name.split(' ')[0]}</span>
                                <span className="text-[10px] text-amber-300">🪷</span>
                            </button>
                        ) : (
                            <button
                                onClick={() => openModal('login')}
                                className="btn-temple-maroon px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide shadow-md"
                            >
                                Get Started
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};
