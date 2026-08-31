'use client';

import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
  ComposedChart,
  Area,
  AreaChart,
} from 'recharts';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { Download } from 'lucide-react';

async function exportChartToPDF(
  chartRef: React.RefObject<HTMLDivElement | null>,
  testName: string
) {
  if (!chartRef.current) return;

  try {
    const canvas = await html2canvas(chartRef.current, {
      backgroundColor: '#ffffff',
      scale: 2,
    });

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 280;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 10, 20, imgWidth, imgHeight);
    pdf.setFontSize(12);
    pdf.text(`${testName} Health Trend Report`, 10, 10);

    pdf.save(`${testName}-trends-${new Date().toISOString().split('T')[0]}.pdf`);
  } catch (error) {
    console.error('Failed to export PDF:', error);
  }
}

interface TrendDataPoint {
  date: string;
  value: number;
  unit: string;
  reference_min?: number;
  reference_max?: number;
  status: 'normal' | 'low' | 'high';
  report_id: string;
}

interface TrendChartProps {
  testName: string;
  unit: string;
  data: TrendDataPoint[];
  referenceMin?: number;
  referenceMax?: number;
}

export default function TrendChart({
  testName,
  unit,
  data,
  referenceMin,
  referenceMax,
}: TrendChartProps) {
  const chartRef = React.useRef<HTMLDivElement>(null);

  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        No data available for {testName}
      </div>
    );
  }

  // Get reference range from first data point if not provided
  const min = referenceMin || data[0]?.reference_min;
  const max = referenceMax || data[0]?.reference_max;

  // Format dates for display (YYYY-MM-DD)
  const chartData = data.map((point) => ({
    ...point,
    displayDate: new Date(point.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    }),
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'low':
        return '#3b82f6';
      case 'high':
        return '#ef4444';
      default:
        return '#10b981';
    }
  };

  return (
    <div ref={chartRef} className="bg-white rounded-lg shadow-lg p-6 w-full">
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">{testName} Trend</h3>
          <p className="text-gray-600 text-sm mt-1">
            {data.length} measurements over {Math.ceil((new Date(data[data.length - 1].date).getTime() - new Date(data[0].date).getTime()) / (1000 * 60 * 60 * 24))} days
          </p>
        </div>
        <button
          onClick={() => exportChartToPDF(chartRef, testName)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
        >
          <Download className="h-4 w-4" />
          Export PDF
        </button>
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis
            dataKey="displayDate"
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            label={{ value: unit, angle: -90, position: 'insideLeft', offset: 10 }}
          />

          {/* Reference range shading */}
          {min && max && (
            <Area
              type="monotone"
              dataKey={() => max}
              fill="#d1fae5"
              stroke="none"
              isAnimationActive={false}
              legendType="none"
            />
          )}

          {/* Reference min/max lines */}
          {min && (
            <ReferenceLine
              y={min}
              stroke="#9ca3af"
              strokeDasharray="5 5"
              label={{ value: `Min: ${min}`, position: 'right', fill: '#6b7280', fontSize: 12 }}
            />
          )}
          {max && (
            <ReferenceLine
              y={max}
              stroke="#9ca3af"
              strokeDasharray="5 5"
              label={{ value: `Max: ${max}`, position: 'right', fill: '#6b7280', fontSize: 12 }}
            />
          )}

          {/* Main trend line */}
          <Line
            type="monotone"
            dataKey="value"
            stroke="#0ea5e9"
            strokeWidth={2}
            dot={{
              fill: '#0ea5e9',
              r: 4,
            }}
            activeDot={{
              r: 6,
            }}
            name={`${testName} (${unit})`}
          />

          <Tooltip
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
            }}
            formatter={(value: any) => [
              `${value} ${unit}`,
              testName,
            ]}
            labelFormatter={(label) => `Date: ${label}`}
          />

          <Legend />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Status summary */}
      <div className="mt-6 grid grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-lg p-4 text-center">
          <p className="text-green-600 font-bold text-lg">
            {data.filter((d) => d.status === 'normal').length}
          </p>
          <p className="text-green-700 text-sm">Normal</p>
        </div>
        <div className="bg-blue-50 rounded-lg p-4 text-center">
          <p className="text-blue-600 font-bold text-lg">
            {data.filter((d) => d.status === 'low').length}
          </p>
          <p className="text-blue-700 text-sm">Low</p>
        </div>
        <div className="bg-red-50 rounded-lg p-4 text-center">
          <p className="text-red-600 font-bold text-lg">
            {data.filter((d) => d.status === 'high').length}
          </p>
          <p className="text-red-700 text-sm">High</p>
        </div>
      </div>
    </div>
  );
}
