import React from 'react';
import { MapGroundingChunk } from '../types';

interface GroundingChipProps {
  mapData: MapGroundingChunk;
}

const GroundingChip: React.FC<GroundingChipProps> = ({ mapData }) => {
  return (
    <a
      href={mapData.uri}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 shadow-sm rounded-lg px-3 py-2 mr-2 mb-2 hover:bg-indigo-50 dark:hover:bg-slate-700 hover:border-indigo-200 dark:hover:border-slate-600 transition-colors group text-sm max-w-full"
    >
      <div className="bg-indigo-100 dark:bg-slate-700 p-1.5 rounded-full group-hover:bg-indigo-200 dark:group-hover:bg-slate-600 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </div>
      <div className="flex flex-col overflow-hidden">
        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{mapData.title}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 truncate">View on Google Maps</span>
      </div>
    </a>
  );
};

export default GroundingChip;