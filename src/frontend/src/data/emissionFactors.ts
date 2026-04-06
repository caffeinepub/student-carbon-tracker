export type Category = "transport" | "food" | "energy" | "shopping";

export interface SubcategoryOption {
  value: string;
  label: string;
  factor: number; // kg CO2 per unit
  unit: string;
}

export const EMISSION_FACTORS: Record<Category, SubcategoryOption[]> = {
  transport: [
    { value: "bus", label: "Bus", factor: 0.089, unit: "km" },
    { value: "car", label: "Car", factor: 0.21, unit: "km" },
    { value: "bike", label: "Bike", factor: 0, unit: "km" },
    { value: "walk", label: "Walking", factor: 0, unit: "km" },
    { value: "flight", label: "Flight", factor: 0.255, unit: "km" },
    { value: "train", label: "Train", factor: 0.041, unit: "km" },
  ],
  food: [
    { value: "meat_meal", label: "Meat Meal", factor: 3.3, unit: "meal" },
    {
      value: "vegetarian_meal",
      label: "Vegetarian Meal",
      factor: 1.0,
      unit: "meal",
    },
    { value: "vegan_meal", label: "Vegan Meal", factor: 0.5, unit: "meal" },
    { value: "dairy", label: "Dairy Products", factor: 1.9, unit: "kg" },
  ],
  energy: [
    { value: "electricity", label: "Electricity", factor: 0.233, unit: "kWh" },
    {
      value: "heating_gas",
      label: "Heating (Gas)",
      factor: 0.203,
      unit: "kWh",
    },
    {
      value: "heating_oil",
      label: "Heating (Oil)",
      factor: 0.245,
      unit: "kWh",
    },
  ],
  shopping: [
    { value: "clothes", label: "Clothing Item", factor: 10, unit: "item" },
    { value: "electronics", label: "Electronics", factor: 70, unit: "item" },
    { value: "other", label: "Other Purchase", factor: 5, unit: "item" },
  ],
};

export const CATEGORY_LABELS: Record<Category, string> = {
  transport: "Transport",
  food: "Food",
  energy: "Energy",
  shopping: "Shopping",
};

export function calculateCO2(
  category: Category,
  subcategory: string,
  quantity: number,
): number {
  const sub = EMISSION_FACTORS[category]?.find((s) => s.value === subcategory);
  if (!sub) return 0;
  return Math.round(sub.factor * quantity * 100) / 100;
}
