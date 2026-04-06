import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Loader2, LogIn, Target, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { SAMPLE_ACTIVITIES } from "../data/sampleData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetActivities,
  useGetMonthlyGoal,
  useSetMonthlyGoal,
} from "../hooks/useQueries";

export function Goals() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;

  const { data: backendActivities = [] } = useGetActivities();
  const { data: monthlyGoal = 80, isLoading: goalLoading } =
    useGetMonthlyGoal();
  const { mutate: setGoal, isPending: isSetting } = useSetMonthlyGoal();

  const [goalInput, setGoalInput] = useState("");

  const now = new Date();
  const thisMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const allActivities = useMemo(() => {
    return [...SAMPLE_ACTIVITIES, ...backendActivities];
  }, [backendActivities]);

  const thisMonthTotal = useMemo(
    () =>
      allActivities
        .filter((a) => a.date.startsWith(thisMonthStr))
        .reduce((s, a) => s + a.co2kg, 0),
    [allActivities, thisMonthStr],
  );

  const progressPct =
    monthlyGoal > 0 ? Math.min((thisMonthTotal / monthlyGoal) * 100, 100) : 0;
  const isOnTrack = thisMonthTotal <= monthlyGoal;
  const remaining = Math.max(monthlyGoal - thisMonthTotal, 0);

  function handleSetGoal(e: React.FormEvent) {
    e.preventDefault();
    const val = Number.parseFloat(goalInput);
    if (Number.isNaN(val) || val <= 0) {
      toast.error("Please enter a valid goal.");
      return;
    }
    setGoal(val, {
      onSuccess: () => {
        toast.success("Monthly goal updated! 🎯");
        setGoalInput("");
      },
      onError: () => toast.error("Failed to update goal."),
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-xl space-y-5"
    >
      <Card data-ocid="goals.progress.card" className="shadow-card">
        <CardHeader>
          <CardTitle className="font-display flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Monthly CO₂ Goal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {goalLoading ? (
            <div
              data-ocid="goals.loading_state"
              className="flex justify-center py-6"
            >
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-4xl font-display font-bold text-foreground">
                    {thisMonthTotal.toFixed(1)}
                    <span className="text-base font-normal text-muted-foreground ml-1">
                      kg
                    </span>
                  </p>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    of {monthlyGoal} kg goal
                  </p>
                </div>
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${
                    isOnTrack
                      ? "bg-primary/10 text-primary"
                      : "bg-destructive/10 text-destructive"
                  }`}
                >
                  {isOnTrack ? (
                    <>
                      <TrendingDown className="w-4 h-4" /> On Track
                    </>
                  ) : (
                    <>
                      <TrendingUp className="w-4 h-4" /> Over Limit
                    </>
                  )}
                </div>
              </div>

              <Progress
                data-ocid="goals.progress.bar"
                value={progressPct}
                className="h-3"
              />

              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="rounded-lg bg-muted/60 p-3 text-center">
                  <p className="text-lg font-display font-bold">
                    {progressPct.toFixed(0)}%
                  </p>
                  <p className="text-xs text-muted-foreground">Used</p>
                </div>
                <div className="rounded-lg bg-muted/60 p-3 text-center">
                  <p className="text-lg font-display font-bold">
                    {remaining.toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Remaining (kg)
                  </p>
                </div>
                <div className="rounded-lg bg-muted/60 p-3 text-center">
                  <p className="text-lg font-display font-bold">
                    {monthlyGoal}
                  </p>
                  <p className="text-xs text-muted-foreground">Goal (kg)</p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {isLoggedIn ? (
        <Card data-ocid="goals.update.card" className="shadow-card">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Update Monthly Goal
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              The average person emits ~400 kg CO₂/month. Students typically
              emit 60–120 kg/month.
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSetGoal} className="flex gap-3">
              <div className="flex-1">
                <Label htmlFor="goalInput" className="sr-only">
                  New goal in kg CO₂
                </Label>
                <Input
                  id="goalInput"
                  data-ocid="goals.goal.input"
                  type="number"
                  min="1"
                  step="1"
                  placeholder={`Current: ${monthlyGoal} kg`}
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                data-ocid="goals.set_goal.button"
                disabled={isSetting}
              >
                {isSetting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Set Goal"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card data-ocid="goals.login_prompt.card" className="shadow-card">
          <CardContent className="py-6 flex flex-col items-center gap-3 text-center">
            <p className="text-sm text-muted-foreground">
              Log in to set and track a personal monthly goal.
            </p>
            <Button
              data-ocid="goals.login.button"
              onClick={login}
              variant="outline"
              className="gap-2"
            >
              <LogIn className="w-4 h-4" /> Log in
            </Button>
          </CardContent>
        </Card>
      )}

      <Card data-ocid="goals.tips.card" className="shadow-card bg-accent/40">
        <CardContent className="py-4">
          <p className="text-sm font-semibold mb-2">💡 Suggested Goals</p>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>
              🌱 <strong>Ambitious:</strong> 50 kg/month — near-zero lifestyle
              changes needed
            </li>
            <li>
              ✅ <strong>Realistic:</strong> 80 kg/month — typical eco-conscious
              student
            </li>
            <li>
              📉 <strong>Getting started:</strong> 120 kg/month — cutting
              high-impact activities
            </li>
          </ul>
        </CardContent>
      </Card>
    </motion.div>
  );
}
