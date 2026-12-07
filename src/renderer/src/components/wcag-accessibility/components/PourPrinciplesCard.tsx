import React, { useMemo } from 'react';
import { Layers } from 'lucide-react';
import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import SectionCard from '../../shared/SectionCard';
import type { PourPrincipleData } from '../types';
import { POUR_PRINCIPLE_KEYS, POUR_RADAR_COLOR } from '../constants';
import { fmtRate } from '../utils';

interface Props {
  principles: PourPrincipleData[];
}

const PourPrinciplesCard: React.FC<Props> = ({ principles }) => {
  // Build radar data in diamond order: Perceivable(top), Operable(right), Understandable(bottom), Robust(left)
  const radarData = useMemo(
    () =>
      POUR_PRINCIPLE_KEYS.map((key) => {
        const principle = principles.find((item) => item.key === key);
        return { subject: principle?.label ?? key, score: principle?.score ?? 0 };
      }),
    [principles],
  );

  return (
    <SectionCard
      title="POUR Principles"
      icon={<Layers size={20} className="text-purple-500" aria-hidden="true" />}
      className="h-full"
    >
      {/* Radar Chart */}
      <div className="h-[220px]" role="img" aria-label="POUR principles accessibility score radar chart">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis
              dataKey="subject"
              tick={{ fill: '#4b5563', fontSize: 11, fontWeight: 500 }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fill: '#6b7280', fontSize: 9 }}
              tickCount={4}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke={POUR_RADAR_COLOR}
              fill={POUR_RADAR_COLOR}
              fillOpacity={0.2}
              strokeWidth={2}
            />
            <Tooltip
              content={({ payload }) => {
                if (!payload?.length) return null;
                const item = payload[0].payload;
                return (
                  <div className="bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm text-sm">
                    <p className="font-semibold text-gray-800">{item.subject}</p>
                    <p className="text-indigo-600 font-bold">{fmtRate(item.score)}</p>
                  </div>
                );
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* 2×2 Issues Grid */}
      <div className="mt-3 pt-3 border-t border-gray-100 grid grid-cols-2 gap-2.5">
        {principles.map(({ key, label, issues }) => (
          <div
            key={key}
            className="flex items-center justify-between text-xs gap-2 bg-gray-50/80 border border-gray-100 rounded-lg px-2.5 py-2"
          >
            <span className="text-gray-700 min-w-0 truncate">{label}</span>
            <span className={issues > 0 ? 'font-semibold text-red-600' : 'font-semibold text-gray-600'}>
              {issues.toLocaleString()} {issues === 1 ? 'issue' : 'issues'}
            </span>
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

export default PourPrinciplesCard;
