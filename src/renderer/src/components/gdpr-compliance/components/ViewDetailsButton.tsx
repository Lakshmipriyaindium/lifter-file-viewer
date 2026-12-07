import React from 'react';
import { GDPR_LABELS } from '../constants';

interface ViewDetailsButtonProps {
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}

/** Shared section card header action button for opening GDPR detail modals */
const ViewDetailsButton: React.FC<ViewDetailsButtonProps> = ({
  onClick,
  disabled = false,
  label = GDPR_LABELS.viewDetails,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="text-xs font-semibold text-orange-600 hover:text-orange-700 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
  >
    {label}
  </button>
);

export default ViewDetailsButton;
