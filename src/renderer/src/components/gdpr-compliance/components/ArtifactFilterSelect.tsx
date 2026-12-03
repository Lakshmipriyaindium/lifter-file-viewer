import React from 'react';
import { GDPR_LABELS } from '../constants';

interface ArtifactFilterSelectProps {
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  ariaLabel: string;
}

/** Shared artifact filter dropdown used across GDPR detail modals */
const ArtifactFilterSelect: React.FC<ArtifactFilterSelectProps> = ({
  value,
  options,
  onChange,
  ariaLabel,
}) => (
  <select
    value={value}
    onChange={(event) => onChange(event.target.value)}
    aria-label={ariaLabel}
    className="text-xs font-medium text-gray-700 bg-white border border-gray-200 rounded-lg px-2.5 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 cursor-pointer"
  >
    <option value={GDPR_LABELS.allArtifactsValue}>{GDPR_LABELS.allArtifactsLabel}</option>
    {options.map((name) => (
      <option key={name} value={name}>
        {name}
      </option>
    ))}
  </select>
);

export default ArtifactFilterSelect;
