'use client';

import React, { useState } from 'react';
import { Calendar } from 'lucide-react';

interface TimeRangeSelectorProps {
  onRangeChange: (startDate: Date, endDate: Date) => void;
}

export default function TimeRangeSelector({ onRangeChange }: TimeRangeSelectorProps) {
  const [activeRange, setActiveRange] = useState<'3m' | '6m' | '1y' | 'all'>('1y');

  const calculateRange = (range: '3m' | '6m' | '1y' | 'all') => {
    const endDate = new Date();
    const startDate = new Date();

    switch (range) {
      case '3m':
        startDate.setMonth(startDate.getMonth() - 3);
        break;
      case '6m':
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      case '1y':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      case 'all':
        startDate.setFullYear(1970);
        break;
    }

    return { startDate, endDate };
  };

  const handleRangeClick = (range: '3m' | '6m' | '1y' | 'all') => {
    setActiveRange(range);
    const { startDate, endDate } = calculateRange(range);
    onRangeChange(startDate, endDate);
  };

  const ranges = [
    { label: '3 Months', value: '3m' as const },
    { label: '6 Months', value: '6m' as const },
    { label: '1 Year', value: '1y' as const },
    { label: 'All Time', value: 'all' as const },
  ];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-blue-600" />
        <h3 className="text-lg font-bold text-gray-900">Time Range</h3>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {ranges.map((range) => (
          <button
            key={range.value}
            onClick={() => handleRangeClick(range.value)}
            className={`px-4 py-3 rounded-lg font-medium transition ${
              activeRange === range.value
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {range.label}
          </button>
        ))}
      </div>
    </div>
  );
}
