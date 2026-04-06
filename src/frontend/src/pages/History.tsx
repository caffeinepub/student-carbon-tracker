import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Car,
  Leaf,
  Loader2,
  ShoppingBag,
  Trash2,
  Utensils,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";
import { toast } from "sonner";
import type { Activity } from "../backend.d";
import { SAMPLE_ACTIVITIES } from "../data/sampleData";
import { useDeleteActivity, useGetActivities } from "../hooks/useQueries";

const CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  transport: Car,
  food: Utensils,
  energy: Zap,
  shopping: ShoppingBag,
};

const CATEGORY_COLORS: Record<string, string> = {
  transport: "oklch(0.68 0.18 152)",
  food: "oklch(0.72 0.16 200)",
  energy: "oklch(0.75 0.15 80)",
  shopping: "oklch(0.65 0.18 30)",
};

export function History() {
  const { data: backendActivities = [], isLoading } = useGetActivities();
  const { mutate: deleteActivity, isPending: isDeleting } = useDeleteActivity();

  const allActivities = useMemo<Activity[]>(() => {
    const combined = [...SAMPLE_ACTIVITIES, ...backendActivities];
    return combined.sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [backendActivities]);

  function handleDelete(id: bigint) {
    deleteActivity(id, {
      onSuccess: () => toast.success("Activity deleted."),
      onError: () => toast.error("Failed to delete activity."),
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card data-ocid="history.list.card" className="shadow-card">
        <CardHeader>
          <CardTitle className="font-display">Activity History</CardTitle>
          <p className="text-sm text-muted-foreground">
            {allActivities.length} activities logged
          </p>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div
              data-ocid="history.loading_state"
              className="flex justify-center py-12"
            >
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : allActivities.length === 0 ? (
            <div
              data-ocid="history.empty_state"
              className="py-12 text-center text-muted-foreground"
            >
              <Leaf className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No activities yet. Start logging to see your history!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {allActivities.map((act, i) => {
                const Icon = CATEGORY_ICONS[act.category] || Leaf;
                const isReal = act.id > 0n;
                return (
                  <div
                    key={String(act.id)}
                    data-ocid={`history.item.${i + 1}`}
                    className="flex items-center justify-between py-2.5 px-3 rounded-lg hover:bg-muted/40 transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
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
                          <span className="ml-1.5 text-xs text-muted-foreground capitalize">
                            ({act.category})
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {act.date} · {act.quantity} {act.unit}
                          {act.note ? ` · ${act.note}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        {act.co2kg.toFixed(2)} kg
                      </span>
                      {isReal && (
                        <Button
                          data-ocid={`history.delete_button.${i + 1}`}
                          variant="ghost"
                          size="icon"
                          className="w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                          onClick={() => handleDelete(act.id)}
                          disabled={isDeleting}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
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
