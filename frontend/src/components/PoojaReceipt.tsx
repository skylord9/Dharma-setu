import React from 'react';
import { motion } from 'motion/react';
import { VerifiedSealIcon } from './icons/HeritageIcons';
import { Icon } from './Icon';

interface PoojaReceiptProps {
  templeName: string;
  poojaName: string;
  priestName?: string;
  timestamp: string;
  receiptId: string;
  amount: number;
  status: 'completed' | 'scheduled' | 'in-progress';
  verificationStatus?: 'verified' | 'pending' | 'community';
  onShare?: () => void;
  onViewProof?: () => void;
}

/**
 * PoojaReceipt — Trust layer component
 * 
 * A stamped-document aesthetic receipt for completed pooja bookings.
 * Shows: temple name, pooja performed, priest name, timestamp, receipt ID.
 * Shareable as an image — critical for WhatsApp family sharing in India.
 */
export const PoojaReceipt = ({
  templeName,
  poojaName,
  priestName,
  timestamp,
  receiptId,
  amount,
  status,
  verificationStatus,
  onShare,
  onViewProof,
}: PoojaReceiptProps) => {
  const statusConfig = {
    completed: { label: 'Completed', color: 'text-emerald-700 bg-emerald-50', icon: 'check' },
    scheduled: { label: 'Scheduled', color: 'text-amber-700 bg-amber-50', icon: 'clock' },
    'in-progress': { label: 'In Progress', color: 'text-blue-700 bg-blue-50', icon: 'loader' },
  } as const;

  const currentStatus = statusConfig[status];
  const formattedDate = new Date(timestamp).toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card-receipt animate-bell-resonance"
    >
      {/* Verification Seal Watermark */}
      {verificationStatus === 'verified' && (
        <div className="receipt-seal">
          <VerifiedSealIcon size={64} />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-serif font-bold text-stone-800">{poojaName}</h3>
          <p className="text-sm text-stone-500 mt-0.5">{templeName}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${currentStatus.color}`}>
          <Icon name={currentStatus.icon as any} className="w-3 h-3" />
          {currentStatus.label}
        </span>
      </div>

      <div className="receipt-divider" />

      {/* Details Grid */}
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">Date & Time</p>
          <p className="text-stone-700">{formattedDate}</p>
        </div>
        {priestName && (
          <div>
            <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">Priest</p>
            <p className="text-stone-700">{priestName}</p>
          </div>
        )}
        <div>
          <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">Amount</p>
          <p className="text-stone-700 font-semibold">₹{amount.toLocaleString('en-IN')}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-stone-400 font-bold mb-1">Receipt ID</p>
          <p className="text-stone-700 font-mono text-xs">{receiptId}</p>
        </div>
      </div>

      <div className="receipt-divider" />

      {/* Actions */}
      <div className="flex gap-3">
        {onViewProof && status === 'completed' && (
          <button
            onClick={onViewProof}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all
              bg-white border border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50"
          >
            <Icon name="camera" className="w-3.5 h-3.5" />
            View Proof
          </button>
        )}
        {onShare && (
          <button
            onClick={onShare}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all
              bg-white border border-stone-200 text-stone-600 hover:border-stone-300 hover:bg-stone-50"
          >
            <Icon name="share" className="w-3.5 h-3.5" />
            Share
          </button>
        )}
      </div>
    </motion.div>
  );
};
