import { DietMode, MacroTargets, MealEntry } from '../types';

export const DIET_TARGETS: Record<DietMode, { label: string; summary: string; targets: MacroTargets }> = {
  regain: {
    label: 'Lean Regain (+250 kcal surplus)',
    summary: '2,900 kcal, 150g protein, 405g carbs, 75g fat — built for rapid 4–8 week muscle-memory regain at 75 kg, 178 cm, age 23.',
    targets: {
      calories: 2900,
      proteinG: 150,
      carbsG: 405,
      fatG: 75
    }
  },
  recomp: {
    label: 'Recomp Maintenance',
    summary: '2,700 kcal, 155g protein, 355g carbs, 73g fat — maintains weight while leaning out if waist rises faster than strength.',
    targets: {
      calories: 2700,
      proteinG: 155,
      carbsG: 355,
      fatG: 73
    }
  }
};

export function createDefaultMeals(mode: DietMode): MealEntry[] {
  if (mode === 'recomp') {
    return [
      {
        id: 'meal-1',
        name: 'Meal 1: Protein Oats & Whole Eggs',
        details: '80g rolled oats + 250ml milk + 3 whole eggs + 1 banana + 1 tbsp honey',
        calories: 720,
        proteinG: 36,
        carbsG: 94,
        fatG: 22,
        eaten: false
      },
      {
        id: 'meal-2',
        name: 'Meal 2: Chicken Breast, Rice & Olive Oil',
        details: '200g cooked chicken breast + 250g cooked white rice + 1 tsp olive oil + mixed greens',
        calories: 740,
        proteinG: 56,
        carbsG: 92,
        fatG: 15,
        eaten: false
      },
      {
        id: 'meal-3',
        name: 'Meal 3: Pre/Post-Workout Fuel',
        details: '250g Greek yogurt (or 1 scoop whey) + 2 slices sourdough/toast + 1 apple',
        calories: 520,
        proteinG: 30,
        carbsG: 78,
        fatG: 8,
        eaten: false
      },
      {
        id: 'meal-4',
        name: 'Meal 4: Lean Beef / Tuna Pasta or Potatoes',
        details: '180g lean beef or 2 cans tuna + 350g roasted potatoes or 110g dry pasta + veggies',
        calories: 720,
        proteinG: 36,
        carbsG: 90,
        fatG: 24,
        eaten: false
      }
    ];
  }

  return [
    {
      id: 'meal-1',
      name: 'Meal 1: Oats, Milk, Eggs & Banana',
      details: '90g rolled oats + 300ml milk + 3 whole eggs + 1 banana + 15g peanut butter',
      calories: 820,
      proteinG: 38,
      carbsG: 108,
      fatG: 25,
      eaten: false
    },
    {
      id: 'meal-2',
      name: 'Meal 2: Chicken Breast, Basmati Rice & Salad',
      details: '200g cooked chicken breast + 300g cooked rice + 1 tbsp olive oil + cucumber/tomato salad',
      calories: 810,
      proteinG: 54,
      carbsG: 108,
      fatG: 16,
      eaten: false
    },
    {
      id: 'meal-3',
      name: 'Meal 3: Post-Workout Recovery Shake & Toast',
      details: '250g Greek yogurt (or 30g whey) + 250ml milk + 2 slices toast w/ jam + 1 orange',
      calories: 560,
      proteinG: 28,
      carbsG: 92,
      fatG: 8,
      eaten: false
    },
    {
      id: 'meal-4',
      name: 'Meal 4: Lean Beef / Cottage Cheese & Pasta/Potatoes',
      details: '160g lean ground beef (or 2 cans tuna) + 120g dry pasta (or 400g potatoes) + tomato sauce',
      calories: 710,
      proteinG: 34,
      carbsG: 96,
      fatG: 22,
      eaten: false
    }
  ];
}

export const SUPPLEMENT_PROTOCOL = [
  {
    name: 'Creatine Monohydrate',
    dose: '5 g daily (any time, with water or a meal)',
    reason: 'Restores intramuscular phosphocreatine stores, boosts high-rep home set capacity, and draws intracellular water back into muscles (Kreider et al., ISSN 2017).'
  },
  {
    name: 'Hydration & Electrolytes',
    dose: '3.0 – 3.5 L water/day + normal salting of meals',
    reason: 'Supports glycogen storage (3g water per 1g muscle glycogen), pumps, and creatine cellular uptake.'
  },
  {
    name: 'Sleep Target',
    dose: '7.5 – 8.5 hours per night',
    reason: 'Primary driver of myofibrillar protein synthesis recovery and cortisol control during rapid retraining.'
  }
];
