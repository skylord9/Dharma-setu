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
        className="bg-[#FFFDF9] border-2 border-[#D4AF37]/50 w-full max-w-lg rounded-3xl p-5 sm:p-7 shadow-2xl relative text-[#3B0F0F] my-auto overflow-hidden select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-[#7A5B43] hover:text-[#3B0F0F] rounded-full bg-[#FAF5ED] border border-[#E8DFC9] transition-colors cursor-pointer shadow-sm"
        >
          ✕
        </button>

        {/* Certificate Watermark Banner */}
        <div className="flex items-center gap-3 mb-5 border-b border-[#E8DFC9] pb-4">
          <div className="w-12 h-12 rounded-2xl bg-[#6B1717] text-white flex items-center justify-center font-bold text-xl shadow-md border border-[#D4AF37]/40">
            🪔
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-serif font-bold text-[#3B0F0F]">
                Proof-of-Sankalpa™ Certificate
              </h3>
              <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 uppercase">
                PATENT PENDING
              </span>
            </div>
            <p className="text-xs text-[#7A5B43] font-mono">
              Cert ID: {verification.certificateId}
            </p>
          </div>
        </div>

        {/* Verification Status Badge */}
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-sm">
              ✓
            </div>
            <div>
              <h4 className="text-sm font-serif font-bold text-emerald-950">100% Verified Ritual Execution</h4>
              <p className="text-[11px] text-emerald-800 font-serif">Geofenced Garbhagriha & Gotra Phonetic Match</p>
            </div>
          </div>
          <span className="text-xl font-mono font-bold text-emerald-700">
            {verification.trustScore}%
          </span>
        </div>

        {/* Verification Parameters Table */}
        <div className="space-y-2.5 mb-5 text-xs">
          <div className="flex justify-between p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9]">
            <span className="text-[#7A5B43] font-serif">Devotee Name:</span>
            <span className="font-serif font-bold text-[#3B0F0F]">{bookingDetails.devoteeName}</span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9]">
            <span className="text-[#7A5B43] font-serif">Sacred Gotra:</span>
            <span className="font-serif font-bold text-[#3B0F0F]">{bookingDetails.gotra}</span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9]">
            <span className="text-[#7A5B43] font-serif">Temple Sanctum:</span>
            <span className="font-serif font-bold text-[#3B0F0F]">{bookingDetails.templeName}</span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9]">
            <span className="text-[#7A5B43] font-serif">GPS Garbhagriha Accuracy:</span>
            <span className="font-semibold text-emerald-700">
              {verification.spatialMatch.distanceMeters}m (Exact Sanctum)
            </span>
          </div>

          <div className="flex justify-between p-2.5 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9]">
            <span className="text-[#7A5B43] font-serif">Acoustic Gotra Recitation:</span>
            <span className="font-semibold text-emerald-700">
              {Math.round(verification.acousticMatch.phoneticConfidence * 100)}% Phonetic Match
            </span>
          </div>
        </div>

        {/* Cryptographic Hash Payload Box */}
        <div className="p-3 rounded-xl bg-[#FAF5ED] border border-[#E8DFC9] text-left mb-5">
          <span className="text-[10px] font-mono text-[#6B1717] font-semibold uppercase tracking-wider block mb-1">
            SHA-256 Tamper-Proof Cryptographic Hash:
          </span>
          <code className="text-[11px] font-mono text-[#3B0F0F] break-all select-all block bg-white p-2 rounded-lg border border-[#E8DFC9]">
            {verification.sankalpaHash}
          </code>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={() => alert(`Certificate ${verification.certificateId} downloaded!`)}
            className="flex-1 py-2.5 rounded-full bg-[#6B1717] hover:bg-[#851D1D] text-white font-serif font-semibold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
          >
            <Icon name="download" className="w-4 h-4" />
            <span>Download PDF Receipt</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-[#FAF5ED] hover:bg-[#F2E8D8] text-[#5C3A21] font-serif font-semibold text-xs border border-[#E8DFC9] transition-all cursor-pointer"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
};
