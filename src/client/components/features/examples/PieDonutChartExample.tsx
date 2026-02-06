import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, Sector } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import { Button } from '@/client/components/ui/button';

const browserData = [
  { name: 'Chrome', value: 62.5, color: 'hsl(142, 76%, 36%)' },
  { name: 'Safari', value: 19.2, color: 'hsl(221, 83%, 53%)' },
  { name: 'Firefox', value: 8.1, color: 'hsl(38, 92%, 50%)' },
  { name: 'Edge', value: 6.3, color: 'hsl(var(--primary))' },
  { name: 'Other', value: 3.9, color: 'hsl(var(--muted-foreground))' },
];

const categoryData = [
  { name: 'Electronics', value: 4500, color: 'hsl(var(--primary))' },
  { name: 'Clothing', value: 3200, color: 'hsl(142, 76%, 36%)' },
  { name: 'Home & Garden', value: 2800, color: 'hsl(221, 83%, 53%)' },
  { name: 'Sports', value: 2100, color: 'hsl(38, 92%, 50%)' },
  { name: 'Books', value: 1400, color: 'hsl(350, 89%, 60%)' },
];

// Custom active shape for interactive pie
const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent, value } = props;

  return (
    <g>
      <text x={cx} y={cy - 10} textAnchor="middle" className="fill-foreground text-sm font-medium">
        {payload.name}
      </text>
      <text x={cx} y={cy + 15} textAnchor="middle" className="fill-muted-foreground text-xs">
        {`${value.toLocaleString()} (${(percent * 100).toFixed(1)}%)`}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 10}
        outerRadius={outerRadius + 14}
        fill={fill}
      />
    </g>
  );
};

export function PieDonutChartExample() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showDonut, setShowDonut] = useState(true);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Pie & Donut Charts</CardTitle>
          <CardDescription>
            Circular charts for showing proportions and distributions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Controls */}
          <div className="flex gap-2">
            <Button
              variant={showDonut ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowDonut(true)}
            >
              Donut
            </Button>
            <Button
              variant={!showDonut ? 'default' : 'outline'}
              size="sm"
              onClick={() => setShowDonut(false)}
            >
              Pie
            </Button>
          </div>

          {/* Charts Grid */}
          <div className="grid md:grid-cols-2 gap-6">
            {/* Browser Share - Interactive */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Browser Market Share (Interactive)</h4>
              <p className="text-xs text-muted-foreground">Hover over segments</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      activeShape={renderActiveShape}
                      data={browserData.map((d, i) => ({ ...d, isActive: i === activeIndex }))}
                      cx="50%"
                      cy="50%"
                      innerRadius={showDonut ? 60 : 0}
                      outerRadius={90}
                      dataKey="value"
                      onMouseEnter={(_, index) => setActiveIndex(index)}
                    >
                      {browserData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Sales - With Legend */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Sales by Category</h4>
              <p className="text-xs text-muted-foreground">With legend</p>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={showDonut ? 50 : 0}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Sales']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px',
                      }}
                    />
                    <Legend
                      layout="vertical"
                      align="right"
                      verticalAlign="middle"
                      formatter={(value) => <span className="text-xs">{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Simple Legend Below */}
          <div className="p-4 border rounded-md bg-muted/30">
            <h4 className="text-sm font-medium mb-3">Custom Legend Style</h4>
            <div className="flex flex-wrap gap-4">
              {browserData.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm">{item.name}</span>
                  <span className="text-sm text-muted-foreground">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Recharts Pie/Donut</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const data = [
  { name: 'Chrome', value: 62.5, color: '#22c55e' },
  { name: 'Safari', value: 19.2, color: '#3b82f6' },
  // ...
];

// Donut Chart (with innerRadius)
<ResponsiveContainer width="100%" height={300}>
  <PieChart>
    <Pie
      data={data}
      cx="50%"
      cy="50%"
      innerRadius={60}  // Makes it a donut
      outerRadius={90}
      paddingAngle={2}
      dataKey="value"
    >
      {data.map((entry, index) => (
        <Cell key={index} fill={entry.color} />
      ))}
    </Pie>
    <Tooltip />
    <Legend />
  </PieChart>
</ResponsiveContainer>

// Pie Chart (no innerRadius)
<Pie innerRadius={0} outerRadius={90} ... />`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
