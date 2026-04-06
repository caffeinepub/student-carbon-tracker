import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Car,
  Leaf,
  ShoppingBag,
  Target,
  TrendingDown,
  TrendingUp,
  Utensils,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { Activity } from "../backend.d";
import type { Page } from "../components/Layout";
import { SAMPLE_ACTIVITIES } from "../data/sampleData";
import { useGetActivities, useGetMonthlyGoal } from "../hooks/useQueries";

const CATEGORY_COLORS: Record<string, string> = {
  transport: "oklch(0.68 0.18 152)",
  food: "oklch(0.72 0.16 200)",
  energy: "oklch(0.75 0.15 80)",
  shopping: "oklch(0.65 0.18 30)",
};

const CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  shopping: ShoppingBag,
};

function getCategoryLabel(cat: string) {
  return cat.charAt(0).toUpperCase() + cat.slice(1);
}

interface DashboardProps {
  onNavigate: (page: Page) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const { data: backendActivities = [] } = useGetActivities();
  const { data: monthlyGoal = 80 } = useGetMonthlyGoal();

  const allActivities = useMemo<Activity[]>(() => {
    const combined = [...SAMPLE_ACTIVITIES, ...backendActivities];
    return combined.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [backendActivities]);

  const now = new Date();
  const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthStr = `${lastMonthDate.getFullYear()}-${String(lastMonthDate.getMonth() + 1).padStart(2, "0")}`;

  const thisMonthTotal = useMemo(
    () =>
      allActivities
        .filter((a) => a.date.startsWith(thisMonthStr))
        .reduce((s, a) => s + a.co2kg, 0),
    [allActivities, thisMonthStr],
  );
  const lastMonthTotal = useMemo(
    () =>
      allActivities
        .filter((a) => a.date.startsWith(lastMonthStr))
        .reduce((s, a) => s + a.co2kg, 0),
    [allActivities, lastMonthStr],
  );
  const goalProgress =
    monthlyGoal > 0 ? Math.min((thisMonthTotal / monthlyGoal) * 100, 100) : 0;

  // Category totals
  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const a of allActivities.filter((a) =>
      a.date.startsWith(thisMonthStr),
    )) {
      map[a.category] = (map[a.category] || 0) + a.co2kg;
    }
    return map;
  }, [allActivities, thisMonthStr]);

  const topCategory =
    Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "—";

  // Daily chart for last 30 days
  const dailyData = useMemo(() => {
    const map: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split("T")[0];
      map[key] = 0;
    }
    for (const a of allActivities) {
      if (map[a.date] !== undefined) map[a.date] += a.co2kg;
    }
    return Object.entries(map).map(([date, co2]) => ({
      date: date.slice(5),
      co2: Math.round(co2 * 100) / 100,
    }));
  }, [allActivities]);

  // Donut data
  const donutData = Object.entries(categoryTotals).map(([cat, val]) => ({
    name: getCategoryLabel(cat),
    value: Math.round(val * 10) / 10,
    color: CATEGORY_COLORS[cat] || "oklch(0.6 0.1 152)",
  }));

  const recentActivities = allActivities.slice(0, 5);
  const vsLastMonth =
    lastMonthTotal > 0
      ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
      : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card data-ocid="dashboard.total_co2.card" className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Total CO₂ This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-display font-bold text-foreground">
              {thisMonthTotal.toFixed(1)}
              <span className="text-base font-normal text-muted-foreground ml-1">
                kg
              </span>
            </p>
          </CardContent>
        </Card>

        <Card data-ocid="dashboard.vs_last_month.card" className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              vs Last Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {vsLastMonth <= 0 ? (
                <TrendingDown className="w-5 h-5 text-primary" />
              ) : (
                <TrendingUp className="w-5 h-5 text-destructive" />
              )}
              <p
                className={`text-3xl font-display font-bold ${
                  vsLastMonth <= 0 ? "text-primary" : "text-destructive"
                }`}
              >
                {vsLastMonth > 0 ? "+" : ""}
                {vsLastMonth.toFixed(0)}%
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-ocid="dashboard.goal_progress.card" className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Goal Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              <p className="text-3xl font-display font-bold text-foreground">
                {goalProgress.toFixed(0)}
                <span className="text-base font-normal text-muted-foreground">
                  %
                </span>
              </p>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${goalProgress}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <Card data-ocid="dashboard.top_category.card" className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Top Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-primary" />
              <p className="text-2xl font-display font-bold text-foreground capitalize">
                {topCategory}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card
          data-ocid="dashboard.daily_chart.card"
          className="xl:col-span-2 shadow-card"
        >
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Daily CO₂ Emissions (Last 30 Days)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart
                data={dailyData}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="co2Gradient" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.68 0.18 152)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.68 0.18 152)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(0.9 0.04 152)"
                />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10, fill: "oklch(0.5 0.06 152)" }}
                  tickLine={false}
                  axisLine={false}
                  interval={4}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "oklch(0.5 0.06 152)" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "white",
                    border: "1px solid oklch(0.9 0.04 152)",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`${v} kg CO₂`, "Emissions"]}
                />
                <Area
                  type="monotone"
                  dataKey="co2"
                  stroke="oklch(0.68 0.18 152)"
                  strokeWidth={2}
                  fill="url(#co2Gradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card data-ocid="dashboard.category_chart.card" className="shadow-card">
          <CardHeader>
            <CardTitle className="text-sm font-semibold">By Category</CardTitle>
          </CardHeader>
          <CardContent>
            {donutData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {donutData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: number) => [`${v} kg`, ""]}
                    contentStyle={{ borderRadius: "8px", fontSize: 12 }}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span
                        style={{ fontSize: 11, color: "oklch(0.4 0.06 152)" }}
                      >
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div
                data-ocid="dashboard.category_chart.empty_state"
                className="h-[220px] flex items-center justify-center text-muted-foreground text-sm"
              >
                No data yet
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card
        data-ocid="dashboard.recent_activities.card"
        className="shadow-card"
      >
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-semibold">
            Recent Activities
          </CardTitle>
          <button
            type="button"
            data-ocid="dashboard.view_all.button"
            onClick={() => onNavigate("history")}
            className="text-xs text-primary hover:underline font-medium"
          >
            View all
          </button>
        </CardHeader>
        <CardContent>
          {recentActivities.length === 0 ? (
            <div
              data-ocid="dashboard.recent_activities.empty_state"
              className="py-8 text-center text-muted-foreground text-sm"
            >
              No activities logged yet.
            </div>
          ) : (
            <div className="space-y-2">
              {recentActivities.map((act, i) => {
                const Icon = CATEGORY_ICONS[act.category] || Leaf;
                return (
                  <div
                    key={String(act.id)}
                    data-ocid={`dashboard.recent_activities.item.${i + 1}`}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{
                          background: `${CATEGORY_COLORS[act.category]}22`,
                        }}
                      >
                        <Icon
                          className="w-4 h-4"
                          style={{ color: CATEGORY_COLORS[act.category] }}
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium capitalize">
                          {act.subcategory.replace(/_/g, " ")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {act.date}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-semibold text-foreground">
                      {act.co2kg.toFixed(2)} kg
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
