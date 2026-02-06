import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { TrendingUp, TrendingDown, Users, DollarSign, ShoppingCart, Eye, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

// Generate sparkline data
const generateSparkline = (trend: 'up' | 'down' | 'flat', points = 12) => {
  const data = [];
  let value = 50 + Math.random() * 20;

  for (let i = 0; i < points; i++) {
    const change = trend === 'up' ? Math.random() * 8 - 2 : trend === 'down' ? Math.random() * 2 - 8 : Math.random() * 6 - 3;
    value = Math.max(10, Math.min(100, value + change));
    data.push({ value });
  }

  return data;
};

interface StatCardProps {
  title: string;
  value: string;
  change: number;
  icon: React.ComponentType<{ className?: string }>;
  sparklineData: { value: number }[];
  prefix?: string;
}

function StatCard({ title, value, change, icon: Icon, sparklineData, prefix = '' }: StatCardProps) {
  const isPositive = change >= 0;

  return (
    <div className="p-4 border rounded-lg bg-background">
      <div className="flex items-center justify-between">
        <div className="p-2 bg-primary/10 rounded-md">
          <Icon className="h-4 w-4 text-primary" />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
          {isPositive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {Math.abs(change)}%
        </div>
      </div>
      <div className="mt-3">
        <p className="text-2xl font-bold">{prefix}{value}</p>
        <p className="text-xs text-muted-foreground">{title}</p>
      </div>
      <div className="h-12 mt-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={sparklineData}>
            <defs>
              <linearGradient id={`gradient-${title}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPositive ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)'} stopOpacity={0.3} />
                <stop offset="100%" stopColor={isPositive ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="value"
              stroke={isPositive ? 'hsl(142, 76%, 36%)' : 'hsl(0, 84%, 60%)'}
              strokeWidth={2}
              fill={`url(#gradient-${title})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

interface MiniSparklineProps {
  data: { value: number }[];
  color?: string;
}

function MiniSparkline({ data, color = 'hsl(var(--primary))' }: MiniSparklineProps) {
  return (
    <div className="h-8 w-20">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <Line type="monotone" dataKey="value" stroke={color} strokeWidth={1.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatsDashboardExample() {
  const [stats, setStats] = useState([
    { title: 'Total Revenue', value: '45,231', change: 12.5, icon: DollarSign, trend: 'up' as const, prefix: '$' },
    { title: 'Active Users', value: '2,350', change: 8.2, icon: Users, trend: 'up' as const },
    { title: 'Orders', value: '1,247', change: -3.1, icon: ShoppingCart, trend: 'down' as const },
    { title: 'Page Views', value: '89.4K', change: 24.7, icon: Eye, trend: 'up' as const },
  ]);

  const [sparklines, setSparklines] = useState<Record<string, { value: number }[]>>({});

  useEffect(() => {
    const newSparklines: Record<string, { value: number }[]> = {};
    stats.forEach((stat) => {
      newSparklines[stat.title] = generateSparkline(stat.trend);
    });
    setSparklines(newSparklines);
  }, []);

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      setStats((prev) =>
        prev.map((stat) => ({
          ...stat,
          change: stat.change + (Math.random() * 2 - 1),
        }))
      );
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const tableData = [
    { name: 'Product A', sales: 1234, revenue: 12340, sparkline: generateSparkline('up', 8) },
    { name: 'Product B', sales: 982, revenue: 9820, sparkline: generateSparkline('up', 8) },
    { name: 'Product C', sales: 756, revenue: 7560, sparkline: generateSparkline('down', 8) },
    { name: 'Product D', sales: 643, revenue: 6430, sparkline: generateSparkline('flat', 8) },
    { name: 'Product E', sales: 521, revenue: 5210, sparkline: generateSparkline('up', 8) },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Stats Dashboard</CardTitle>
          <CardDescription>
            KPI cards with sparklines and trend indicators
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                {...stat}
                sparklineData={sparklines[stat.title] || []}
              />
            ))}
          </div>

          {/* Table with Sparklines */}
          <div className="border rounded-lg">
            <div className="p-3 border-b bg-muted/30">
              <h4 className="font-medium">Top Products</h4>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="text-left p-3">Product</th>
                  <th className="text-right p-3">Sales</th>
                  <th className="text-right p-3">Revenue</th>
                  <th className="text-right p-3">Trend</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row) => (
                  <tr key={row.name} className="border-b last:border-0">
                    <td className="p-3 font-medium">{row.name}</td>
                    <td className="p-3 text-right text-muted-foreground">{row.sales.toLocaleString()}</td>
                    <td className="p-3 text-right">${row.revenue.toLocaleString()}</td>
                    <td className="p-3">
                      <div className="flex justify-end">
                        <MiniSparkline data={row.sparkline} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Simple Metric Row */}
          <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-green-500">
                <TrendingUp className="h-4 w-4" />
                <span className="text-2xl font-bold">94%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Satisfaction Rate</p>
            </div>
            <div className="text-center border-x">
              <div className="flex items-center justify-center gap-1">
                <span className="text-2xl font-bold">2.4s</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Avg. Response Time</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1 text-red-500">
                <TrendingDown className="h-4 w-4" />
                <span className="text-2xl font-bold">0.1%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Error Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Stat Cards with Sparklines</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Sparkline component
function Sparkline({ data, color }) {
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={data}>
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={2}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

// Stat Card
function StatCard({ title, value, change, sparklineData }) {
  const isPositive = change >= 0;

  return (
    <div className="p-4 border rounded-lg">
      <div className="flex justify-between">
        <Icon className="h-4 w-4" />
        <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
          {change}%
        </span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted">{title}</p>
      <Sparkline data={sparklineData} color={isPositive ? 'green' : 'red'} />
    </div>
  );
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
