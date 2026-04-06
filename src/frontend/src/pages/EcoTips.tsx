import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, ShoppingBag, Utensils, Zap } from "lucide-react";
import { motion } from "motion/react";

const TIPS = [
  {
    category: "Transport",
    icon: Car,
    color: "oklch(0.68 0.18 152)",
    tips: [
      {
        title: "Walk or Cycle Short Distances",
        desc: "Any trip under 2 km? Ditch the bus or car. You'll save ~0.18–0.42 kg CO₂ per km and get your steps in.",
        impact: "High",
      },
      {
        title: "Take the Train, Not a Plane",
        desc: "Trains emit ~84% less CO₂ per km than flying. For trips under 500 km, the train is almost always faster door-to-door too.",
        impact: "Very High",
      },
      {
        title: "Carpool with Classmates",
        desc: "Sharing a car with 3 friends cuts your per-person emissions by 75%. Great for group study sessions or weekend trips.",
        impact: "Medium",
      },
      {
        title: "Use Student Bus Passes",
        desc: "Most universities offer discounted bus passes. Buses emit ~4x less CO₂ per km than solo car trips.",
        impact: "Medium",
      },
    ],
  },
  {
    category: "Food",
    icon: Utensils,
    color: "oklch(0.72 0.16 200)",
    tips: [
      {
        title: "Try Meatless Mondays",
        desc: "Swapping one meat meal a week for veggie saves ~2.3 kg CO₂. That's 120 kg/year — equivalent to driving 570 km!",
        impact: "High",
      },
      {
        title: "Cook in Batches",
        desc: "Batch cooking reduces energy use and food waste. Cook once, eat 3–4 times. Especially great for student schedules.",
        impact: "Medium",
      },
      {
        title: "Choose Plant-Based Milk",
        desc: "Oat milk produces ~70% less CO₂ than dairy milk. It's also usually cheaper and lasts longer in a shared fridge.",
        impact: "Medium",
      },
      {
        title: "Reduce Food Waste",
        desc: "Buy only what you'll eat. Food waste in landfills produces methane — 25x more potent than CO₂. Plan your meals!",
        impact: "High",
      },
    ],
  },
  {
    category: "Energy",
    icon: Zap,
    color: "oklch(0.75 0.15 80)",
    tips: [
      {
        title: "Unplug Chargers When Not in Use",
        desc: "Idle chargers still draw power — so-called 'vampire power'. Unplugging saves around 10% of your electricity use.",
        impact: "Low",
      },
      {
        title: "Use Eco Mode on Everything",
        desc: "Enable eco/power-saving mode on your laptop, phone, and dishwasher. It adds up to meaningful savings over a year.",
        impact: "Medium",
      },
      {
        title: "Wash Clothes in Cold Water",
        desc: "90% of a washing machine's energy goes into heating water. Cold wash works just as well and saves ~0.6 kg CO₂ per load.",
        impact: "Medium",
      },
      {
        title: "Turn Off Lights & Heating When Out",
        desc: "Heating an empty room for 8 hours uses ~3–5 kWh. Turning it off while at lectures is an easy win.",
        impact: "High",
      },
    ],
  },
  {
    category: "Shopping",
    icon: ShoppingBag,
    color: "oklch(0.65 0.18 30)",
    tips: [
      {
        title: "Buy Second-Hand First",
        desc: "Before buying new clothes or electronics, check Vinted, Depop, or eBay. Second-hand items have near-zero new production emissions.",
        impact: "Very High",
      },
      {
        title: "Borrow, Don't Buy",
        desc: "Textbooks, formal wear, camping gear — borrow from the library or a friend. Why own it when you only need it once?",
        impact: "High",
      },
      {
        title: "Fix Before Replacing",
        desc: "A broken phone charger or torn bag doesn't need to be replaced immediately. Most repairs cost a fraction of buying new.",
        impact: "Medium",
      },
      {
        title: "Go Digital for Notes",
        desc: "Printing 100 sheets uses ~1 kg of CO₂. Use your laptop and tablet to take notes — and never print a 70-slide lecture deck again.",
        impact: "Low",
      },
    ],
  },
];

const IMPACT_COLORS: Record<string, string> = {
  Low: "bg-muted text-muted-foreground",
  Medium: "bg-accent text-accent-foreground",
  High: "bg-primary/10 text-primary",
  "Very High": "bg-primary/20 text-primary",
};

export function EcoTips() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div>
        <h2 className="text-xl font-display font-bold">
          Eco Tips for Students
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          Practical, science-backed ways to reduce your carbon footprint on a
          student budget.
        </p>
      </div>

      {TIPS.map((section, si) => {
        const Icon = section.icon;
        return (
          <div
            key={section.category}
            data-ocid={`tips.${section.category.toLowerCase()}.panel`}
          >
            <div className="flex items-center gap-2 mb-3">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: `${section.color}20` }}
              >
                <Icon className="w-4 h-4" style={{ color: section.color }} />
              </div>
              <h3 className="font-semibold text-base">{section.category}</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {section.tips.map((tip, ti) => (
                <Card
                  key={tip.title}
                  data-ocid={`tips.${section.category.toLowerCase()}.item.${si * 4 + ti + 1}`}
                  className="shadow-card hover:shadow-md transition-shadow"
                >
                  <CardHeader className="pb-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-sm font-semibold leading-snug">
                        {tip.title}
                      </CardTitle>
                      <Badge
                        className={`text-xs flex-shrink-0 ${IMPACT_COLORS[tip.impact] || ""}`}
                        variant="outline"
                      >
                        {tip.impact}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {tip.desc}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </motion.div>
  );
}
