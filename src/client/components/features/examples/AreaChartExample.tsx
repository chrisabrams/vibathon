import { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import { Button } from '@/client/components/ui/button';

const trafficData = [
  { time: '00:00', organic: 400, direct: 240, referral: 100 },
  { time: '03:00', organic: 300, direct: 139, referral: 80 },
  { time: '06:00', organic: 200, direct: 180, referral: 60 },
  { time: '09:00', organic: 780, direct: 390, referral: 200 },
  { time: '12:00', organic: 890, direct: 480, referral: 280 },
  { time: '15:00', organic: 990, direct: 380, referral: 250 },
  { time: '18:00', organic: 870, direct: 430, referral: 210 },
  { time: '21:00', organic: 650, direct: 290, referral: 150 },
];

const revenueData = [
  { month: 'Jan', thisYear: 4000, lastYear: 2400 },
  { month: 'Feb', thisYear: 3000, lastYear: 2210 },
  { month: 'Mar', thisYear: 5000, lastYear: 2290 },
  { month: 'Apr', thisYear: 4780, lastYear: 2800 },
  { month: 'May', thisYear: 5890, lastYear: 3181 },
  { month: 'Jun', thisYear: 6390, lastYear: 3500 },
  { month: 'Jul', thisYear: 7490, lastYear: 4100 },
  { month: 'Aug', thisYear: 6900, lastYear: 3800 },
  { month: 'Sep', thisYear: 8100, lastYear: 4300 },
  { month: 'Oct', thisYear: 9200, lastYear: 4800 },
  { month: 'Nov', thisYear: 8700, lastYear: 4600 },
  { month: 'Dec', thisYear: 10500, lastYear: 5200 },
];

type StackType = 'none' | 'stacked' | 'percent';

export function AreaChartExample() {
  const [stackType, setStackType] = useState<StackType>('stacked');
  const [showComparison, setShowComparison] = useState(true);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Area Charts</CardTitle>
          <CardDescription>
            Stacked and gradient area charts for showing trends over time
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controls */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={stackType === 'stacked' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStackType('stacked')}
            >
              Stacked
            </Button>
            <Button
              variant={stackType === 'percent' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStackType('percent')}
            >
              100% Stacked
            </Button>
            <Button
              variant={stackType === 'none' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStackType('none')}
            >
              Overlapping
            </Button>
          </div>

          {/* Traffic Sources Chart */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Traffic Sources by Hour</h4>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficData}>
                  <defs>
                    <linearGradient id="colorOrganic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="colorDirect" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="hsl(142, 76%, 36%)" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="colorReferral" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="time" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="organic"
                    stackId={stackType !== 'none' ? '1' : undefined}
                    stroke="hsl(var(--primary))"
                    fill="url(#colorOrganic)"
                  />
                  <Area
                    type="monotone"
                    dataKey="direct"
                    stackId={stackType !== 'none' ? '1' : undefined}
                    stroke="hsl(142, 76%, 36%)"
                    fill="url(#colorDirect)"
                  />
                  <Area
                    type="monotone"
                    dataKey="referral"
                    stackId={stackType !== 'none' ? '1' : undefined}
                    stroke="hsl(38, 92%, 50%)"
                    fill="url(#colorReferral)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue Comparison */}
          <div className="pt-4 border-t space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Revenue Comparison</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowComparison(!showComparison)}
              >
                {showComparison ? 'Hide Last Year' : 'Show Last Year'}
              </Button>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorThisYear" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorLastYear" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="hsl(var(--muted-foreground))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" tickFormatter={(v) => `$${v / 1000}k`} />
                  <Tooltip
                    formatter={(value) => [`$${Number(value).toLocaleString()}`, '']}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  {showComparison && (
                    <Area
                      type="monotone"
                      dataKey="lastYear"
                      stroke="hsl(var(--muted-foreground))"
                      strokeDasharray="5 5"
                      fill="url(#colorLastYear)"
                      name="Last Year"
                    />
                  )}
                  <Area
                    type="monotone"
                    dataKey="thisYear"
                    stroke="hsl(var(--primary))"
                    fill="url(#colorThisYear)"
                    name="This Year"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Recharts Area</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer } from 'recharts';

// Define gradient fills
<defs>
  <linearGradient id="colorBlue" x1="0" y1="0" x2="0" y2="1">
    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
    <stop offset="95%" stopColor="#8884d8" stopOpacity={0}/>
  </linearGradient>
</defs>

// Stacked Area Chart
<AreaChart data={data}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="time" />
  <YAxis />
  <Tooltip />
  <Area
    type="monotone"
    dataKey="organic"
    stackId="1"          // Same stackId = stacked
    stroke="#8884d8"
    fill="url(#colorBlue)"
  />
  <Area
    type="monotone"
    dataKey="direct"
    stackId="1"
    stroke="#82ca9d"
    fill="#82ca9d"
  />
</AreaChart>`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
