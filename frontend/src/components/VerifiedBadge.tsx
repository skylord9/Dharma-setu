import React from 'react';
import { VerifiedSealIcon } from './icons/HeritageIcons';

export type VerificationStatus = 'verified' | 'pending' | 'community';

interface VerifiedBadgeProps {
  status: VerificationStatus;
  /** Show the full label text, or just the icon for compact use */
  compact?: boolean;
  className?: string;
}

const badgeConfig: Record<VerificationStatus, { label: string; cssClass: string; title: string }> = {
  verified: {
    label: 'Verified',
    cssClass: 'badge-verified',
    title: 'Temple-authorized and verified by Dharma Setu',
  },
  pending: {
    label: 'Pending',
    cssClass: 'badge-pending',
    title: 'Verification in progress — temple authorization pending',
  },
  community: {
    label: 'Community',
    cssClass: 'badge-community',
    title: 'Community-listed temple — not yet officially verified',
  },
};

/**
 * VerifiedBadge — Trust layer component
 * 
 * Three-tier verification badge using a wax-seal motif.
 * The verified-green color is ONLY used here — trust has its own color.
 * 
 * @example
 * <VerifiedBadge status="verified" />
 * <VerifiedBadge status="pending" compact />
 */
export const VerifiedBadge = ({ status, compact = false, className = '' }: VerifiedBadgeProps) => {
  const config = badgeConfig[status];

  if (compact) {
    return (
      <span className={`${config.cssClass} !px-2 !py-1 ${className}`} title={config.title}>
        <VerifiedSealIcon className="badge-seal-icon" size={12} />
      </span>
    );
  }

  return (
    <span className={`${config.cssClass} ${className}`} title={config.title}>
      <VerifiedSealIcon className="badge-seal-icon" size={14} />
      <span>{config.label}</span>
    </span>
  );
};
