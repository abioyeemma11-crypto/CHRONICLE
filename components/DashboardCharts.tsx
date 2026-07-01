'use client';

import React from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell
} from 'recharts';

interface CategoryData {
  name: string;
  count: number;
}

export function CategoryDistributionChart({ data }: { data: CategoryData[] }) {
  return (
    <div className="h-64 w-full text-[10px] font-mono">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 10, left: -20, bottom: 0 }}
        >
          <XAxis type="number" stroke="#525252" tickLine={false} axisLine={false} />
          <YAxis dataKey="name" type="category" stroke="#a3a3a3" tickLine={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: '#11110f', borderColor: '#212019', borderRadius: '12px' }}
            itemStyle={{ color: '#ffffff' }}
            labelStyle={{ color: '#10b981', fontWeight: 'bold' }}
            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
          />
          <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]} name="Articles" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

interface StatusData {
  name: string;
  value: number;
  color: string;
}

export function PublishingHealthChart({ data, totalPosts }: { data: StatusData[], totalPosts: number }) {
  return (
    <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-between gap-6 font-mono text-[10px]">
      <div className="h-44 w-44 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={45}
              outerRadius={65}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip 
              contentStyle={{ backgroundColor: '#11110f', borderColor: '#212019', borderRadius: '12px' }}
              itemStyle={{ color: '#ffffff' }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 w-full space-y-2.5">
        {data.map((item, index) => (
          <div key={index} className="flex items-center justify-between text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-neutral-400">{item.name}</span>
            </div>
            <span className="text-white font-bold">{item.value} ({Math.round(item.value / (totalPosts || 1) * 100)}%)</span>
          </div>
        ))}
      </div>
    </div>
  );
}
