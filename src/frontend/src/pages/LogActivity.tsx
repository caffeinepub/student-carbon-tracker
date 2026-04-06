import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Leaf, Loader2, LogIn } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  CATEGORY_LABELS,
  type Category,
  EMISSION_FACTORS,
  calculateCO2,
} from "../data/emissionFactors";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useAddActivity } from "../hooks/useQueries";

const CATEGORIES: Category[] = ["transport", "food", "energy", "shopping"];

export function LogActivity() {
  const { identity, login } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const { mutate: addActivity, isPending } = useAddActivity();

  const [category, setCategory] = useState<Category>("transport");
  const [subcategory, setSubcategory] = useState("");
  const [quantity, setQuantity] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [note, setNote] = useState("");

  const subcategoryOptions = EMISSION_FACTORS[category] || [];
  const selectedSub = subcategoryOptions.find((s) => s.value === subcategory);
  const co2Preview =
    selectedSub && quantity
      ? calculateCO2(category, subcategory, Number.parseFloat(quantity))
      : null;

  function handleCategoryChange(val: string) {
    setCategory(val as Category);
    setSubcategory("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subcategory || !quantity || !date) {
      toast.error("Please fill in all required fields.");
      return;
    }
    const qty = Number.parseFloat(quantity);
    if (Number.isNaN(qty) || qty <= 0) {
      toast.error("Quantity must be a positive number.");
      return;
    }
    const co2kg = calculateCO2(category, subcategory, qty);
    addActivity(
      {
        category,
        subcategory,
        quantity: qty,
        unit: selectedSub?.unit || "",
        co2kg,
        date,
        note,
      },
      {
        onSuccess: () => {
          toast.success("Activity logged successfully! 🌿");
          setSubcategory("");
          setQuantity("");
          setNote("");
        },
        onError: () => toast.error("Failed to log activity. Please try again."),
      },
    );
  }

  if (!isLoggedIn) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-center h-full"
      >
        <Card
          data-ocid="log.login_prompt.card"
          className="w-full max-w-md shadow-card"
        >
          <CardContent className="pt-10 pb-10 flex flex-col items-center gap-4 text-center">
            <div className="w-14 h-14 rounded-2xl bg-accent flex items-center justify-center">
              <Leaf className="w-7 h-7 text-primary" />
            </div>
            <h2 className="text-xl font-display font-bold">
              Log in to Track Activities
            </h2>
            <p className="text-sm text-muted-foreground max-w-xs">
              Sign in with your Internet Identity to start tracking your
              personal carbon footprint.
            </p>
            <Button
              data-ocid="log.login.button"
              onClick={login}
              className="gap-2"
            >
              <LogIn className="w-4 h-4" /> Log in to Continue
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-xl"
    >
      <Card data-ocid="log.form.card" className="shadow-card">
        <CardHeader>
          <CardTitle className="font-display">Log New Activity</CardTitle>
          <p className="text-sm text-muted-foreground">
            Track your carbon footprint by logging activities.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="category">Category</Label>
              <Select value={category} onValueChange={handleCategoryChange}>
                <SelectTrigger
                  id="category"
                  data-ocid="log.category.select"
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {CATEGORY_LABELS[c]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="subcategory">Subcategory</Label>
              <Select value={subcategory} onValueChange={setSubcategory}>
                <SelectTrigger
                  id="subcategory"
                  data-ocid="log.subcategory.select"
                  className="w-full"
                >
                  <SelectValue placeholder="Select type..." />
                </SelectTrigger>
                <SelectContent>
                  {subcategoryOptions.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}{" "}
                      <span className="text-muted-foreground">
                        ({s.factor} kg/{s.unit})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="quantity">
                Quantity{" "}
                {selectedSub ? (
                  <span className="text-muted-foreground">
                    ({selectedSub.unit})
                  </span>
                ) : (
                  ""
                )}
              </Label>
              <Input
                id="quantity"
                data-ocid="log.quantity.input"
                type="number"
                min="0"
                step="0.1"
                placeholder={`e.g. 10 ${selectedSub?.unit || ""}`}
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                data-ocid="log.date.input"
                type="date"
                value={date}
                max={new Date().toISOString().split("T")[0]}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="note">Note (optional)</Label>
              <Textarea
                id="note"
                data-ocid="log.note.textarea"
                placeholder="Any additional context..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={2}
              />
            </div>

            {co2Preview !== null && (
              <div
                data-ocid="log.co2_preview.card"
                className="rounded-lg bg-accent px-4 py-3 flex items-center justify-between"
              >
                <span className="text-sm font-medium text-accent-foreground">
                  Estimated CO₂
                </span>
                <span className="text-lg font-display font-bold text-primary">
                  {co2Preview.toFixed(2)} kg CO₂
                </span>
              </div>
            )}

            <Button
              type="submit"
              data-ocid="log.submit.button"
              className="w-full"
              disabled={isPending}
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
                </>
              ) : (
                "Log Activity"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}
