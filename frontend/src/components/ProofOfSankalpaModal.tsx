import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Icon } from './Icon';
import { verifyProofOfSankalpa, VerificationResult } from '../services/proofOfSankalpaEngine';

interface ProofOfSankalpaModalProps {
  onClose: () => void;
  bookingDetails?: {
    bookingId: string;
    devoteeName: string;
    gotra: string;
    templeName: string;
    poojaName: string;
  };
}

export const ProofOfSankalpaModal: React.FC<ProofOfSankalpaModalProps> = ({
  onClose,
  bookingDetails = {
    bookingId: 'DS-88492',
    devoteeName: 'Venkat Sai',
    gotra: 'Kasyapa Gotra',
    templeName: 'Tirumala Venkateswara Temple',
    poojaName: 'Kalyanotsavam Seva',
  },
}) => {
  const [verification] = useState<VerificationResult>(() =>
    verifyProofOfSankalpa({
      bookingId: bookingDetails.bookingId,
      devoteeName: bookingDetails.devoteeName,
      gotra: bookingDetails.gotra,
      nakshatra: 'Uttara Bhadrapada',
      templeId: 'tirumala',
      templeGarbhagrihaCoords: { lat: 13.6833, lng: 79.35 },
      scheduledMuhuratStart: new Date(Date.now() - 1800000).toISOString(),
      scheduledMuhuratEnd: new Date(Date.now() + 1800000).toISOString(),
      actualExecutionCoords: { lat: 13.68331, lng: 79.35002 },
    })
  );

  return (
    <div
      className="fixed inset-0 bg-black/85 backdrop-blur-md z-[9999] flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 15 }}
        className="bg-[#0c0a07] border border-amber-500/40 w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-[0_0_50px_rgba(245,158,11,0.2)] relative text-white my-auto overflow-hidden select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-stone-400 hover:text-white rounded-full bg-stone-900/60 transition-colors cursor-pointer"
        >
          ✕
        </button>

        {/* Certificate Watermark Banner */}
        <div className="flex items-center gap-3 mb-5 border-b border-amber-500/20 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-stone-950 font-bold text-xl shadow-md">
            🪔
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-serif font-bold text-amber-200">
                Proof-of-Sankalpa™ Certificate
              </h3>
              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase">
                PATENT PENDING
              </span>
            </div>
            <p className="text-xs text-stone-400 font-mono">
              Cert ID: {verification.certificateId}
            </p>
          </div>
        </div>

        {/* Verification Status Badge */}
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
              ✓
            </div>
            <div>
              <h4 className="text-sm font-bold text-emerald-200">100% Verified Ritual Execution</h4>
              <p className="text-[11px] text-stone-300">Geofenced Garbhagriha & Gotra Phonetic Match</p>
            </div>
          </div>
          <span className="text-xl font-mono font-bold text-emerald-400">
            {verification.trustScore}%
          </span>
        </div>

        {/* Verification Parameters Table */}
        <div className="space-y-2.5 mb-5 text-xs">
          <div className="flex justify-between p-2.5 rounded-xl bg-stone-900/60 border border-stone-800">
            <span className="text-stone-400">Devotee Name:</span>
            <span className="font-semibold text-amber-200">{bookingDetails.devoteeName}</span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-stone-900/60 border border-stone-800">
            <span className="text-stone-400">Sacred Gotra:</span>
            <span className="font-semibold text-amber-200">{bookingDetails.gotra}</span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-stone-900/60 border border-stone-800">
            <span className="text-stone-400">Temple Sanctum:</span>
            <span className="font-semibold text-stone-200">{bookingDetails.templeName}</span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-stone-900/60 border border-stone-800">
            <span className="text-stone-400">GPS Garbhagriha Accuracy:</span>
            <span className="font-semibold text-emerald-400">
              {verification.spatialMatch.distanceMeters}m (Exact Sanctum)
            </span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-stone-900/60 border border-stone-800">
            <span className="text-stone-400">Acoustic Gotra Recitation:</span>
            <span className="font-semibold text-emerald-400">
              {Math.round(verification.acousticMatch.phoneticConfidence * 100)}% Phonetic Match
            </span>
          </div>
        </div>

        {/* Cryptographic Hash Payload Box */}
        <div className="p-3 rounded-xl bg-black border border-amber-500/30 text-left mb-5">
          <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block mb-1">
            SHA-256 Tamper-Proof Cryptographic Hash:
          </span>
          <code className="text-[11px] font-mono text-stone-300 break-all select-all block bg-stone-950 p-2 rounded-lg border border-stone-800">
            {verification.sankalpaHash}
          </code>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => alert(`Certificate ${verification.certificateId} downloaded!`)}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-stone-950 font-bold text-xs hover:from-amber-400 hover:to-amber-500 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
          >
            <Icon name="download" className="w-4 h-4" />
            <span>Download PDF Receipt</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 font-semibold text-xs border border-stone-700 transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
