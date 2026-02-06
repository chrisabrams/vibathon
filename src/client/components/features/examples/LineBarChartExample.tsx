import { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import { Button } from '@/client/components/ui/button';

const monthlyData = [
  { month: 'Jan', sales: 4000, revenue: 2400, profit: 1200 },
  { month: 'Feb', sales: 3000, revenue: 1398, profit: 900 },
  { month: 'Mar', sales: 2000, revenue: 9800, profit: 1500 },
  { month: 'Apr', sales: 2780, revenue: 3908, profit: 1800 },
  { month: 'May', sales: 1890, revenue: 4800, profit: 2100 },
  { month: 'Jun', sales: 2390, revenue: 3800, profit: 1700 },
  { month: 'Jul', sales: 3490, revenue: 4300, profit: 2300 },
];

const weeklyData = [
  { day: 'Mon', visitors: 1200, pageViews: 4000 },
  { day: 'Tue', visitors: 1900, pageViews: 5200 },
  { day: 'Wed', visitors: 1500, pageViews: 4800 },
  { day: 'Thu', visitors: 2200, pageViews: 6100 },
  { day: 'Fri', visitors: 2800, pageViews: 7500 },
  { day: 'Sat', visitors: 1800, pageViews: 5000 },
  { day: 'Sun', visitors: 1400, pageViews: 3800 },
];

type ChartType = 'line' | 'bar';

export function LineBarChartExample() {
  const [chartType, setChartType] = useState<ChartType>('line');
  const [showGrid, setShowGrid] = useState(true);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Line & Bar Charts</CardTitle>
          <CardDescription>
            Interactive charts with Recharts - toggle between line and bar views
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controls */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={chartType === 'line' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('line')}
            >
              Line Chart
            </Button>
            <Button
              variant={chartType === 'bar' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setChartType('bar')}
            >
              Bar Chart
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowGrid(!showGrid)}
            >
              {showGrid ? 'Hide Grid' : 'Show Grid'}
            </Button>
          </div>

          {/* Main Chart */}
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'line' ? (
                <LineChart data={monthlyData}>
                  {showGrid && <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />}
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(var(--primary))' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(142, 76%, 36%)"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(142, 76%, 36%)' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="profit"
                    stroke="hsl(38, 92%, 50%)"
                    strokeWidth={2}
                    dot={{ fill: 'hsl(38, 92%, 50%)' }}
                  />
                </LineChart>
              ) : (
                <BarChart data={monthlyData}>
                  {showGrid && <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />}
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="sales" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="revenue" fill="hsl(142, 76%, 36%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="profit" fill="hsl(38, 92%, 50%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Secondary Chart - Weekly Data */}
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium mb-4">Weekly Traffic</h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" className="text-xs" />
                  <YAxis dataKey="day" type="category" className="text-xs" width={40} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--background))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '6px',
                    }}
                  />
                  <Legend />
                  <Bar dataKey="visitors" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="pageViews" fill="hsl(var(--primary) / 0.5)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Recharts Line/Bar</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { LineChart, Line, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { month: 'Jan', sales: 4000, revenue: 2400 },
  { month: 'Feb', sales: 3000, revenue: 1398 },
  // ...
];

// Line Chart
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={data}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Line type="monotone" dataKey="sales" stroke="#8884d8" />
    <Line type="monotone" dataKey="revenue" stroke="#82ca9d" />
  </LineChart>
</ResponsiveContainer>

// Bar Chart
<ResponsiveContainer width="100%" height={300}>
  <BarChart data={data}>
    <XAxis dataKey="month" />
    <YAxis />
    <Tooltip />
    <Bar dataKey="sales" fill="#8884d8" />
  </BarChart>
</ResponsiveContainer>`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
