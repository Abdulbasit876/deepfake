import React from 'react';
import { Info } from 'lucide-react';

interface DemoBannerProps {
  visible?: boolean;
  message?: string;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({
  visible = true,
  message = 'Demo Data Mode: Records, charts, prices, and transactions shown here are frontend mock data stored locally in your browser. Backend APIs and real billing are not yet connected.',
}) => {
  if (!visible) return null;

  return (
    <div className="rounded-2xl bg-indigo-50/80 border border-indigo-100 px-4 py-3 flex items-start gap-3 text-xs text-slate-600">
      <Info className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" />
      <p className="leading-relaxed">
        <strong className="text-indigo-800">Frontend Demo Notice — </strong>
        {message}
      </p>
    </div>
  );
};

