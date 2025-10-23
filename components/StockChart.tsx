import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { DailyPrice } from '../types';

interface StockChartProps {
  data: DailyPrice[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-700/80 backdrop-blur-sm p-3 rounded-md border border-slate-600 shadow-lg">
        <p className="label font-bold text-slate-100">{`Day ${label}`}</p>
        <p className="intro text-cyan-400">{`Price: ₹${payload[0].value.toFixed(2)}`}</p>
      </div>
    );
  }
  return null;
};


const StockChart: React.FC<StockChartProps> = ({ data }) => {
  const formatYAxis = (tickItem: number) => `₹${tickItem.toFixed(0)}`;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 20,
          left: -10,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#475569" />
        <XAxis 
          dataKey="day" 
          stroke="#94a3b8"
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={{ stroke: '#475569' }}
          tickLine={{ stroke: '#475569' }}
          />
        <YAxis 
          stroke="#94a3b8"
          tickFormatter={formatYAxis} 
          domain={['dataMin - 5', 'dataMax + 5']}
          tick={{ fill: '#94a3b8', fontSize: 12 }}
          axisLine={{ stroke: '#475569' }}
          tickLine={{ stroke: '#475569' }}
          />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: '#e2e8f0' }}/>
        <Line 
            type="monotone" 
            dataKey="price" 
            stroke="#22d3ee" 
            strokeWidth={3}
            dot={{ r: 2, fill: '#22d3ee' }}
            activeDot={{ r: 6, stroke: '#06b6d4', fill: 'white' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default StockChart;