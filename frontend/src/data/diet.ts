import { DietMode, MacroTargets, MealEntry } from '../types';

export const DIET_TARGETS: Record<DietMode, { label: string; summary: string; targets: MacroTargets }> = {
  regain: {
    label: 'Lean Regain (+250–350 kcal surplus)',
    summary: '2,950 kcal, 150g protein (2.0 g/kg at 75 kg), 415g carbs, 76g fat — built with affordable Egyptian whole foods.',
    targets: {
      calories: 2950,
      proteinG: 150,
      carbsG: 415,
      fatG: 76
    }
  },
  recomp: {
    label: 'Recomp Maintenance',
    summary: '2,700 kcal, 150g protein, 360g carbs, 73g fat — maintains weight while leaning out if waist rises faster than strength.',
    targets: {
      calories: 2700,
      proteinG: 150,
      carbsG: 360,
      fatG: 73
    }
  }
};

export function createDefaultMeals(mode: DietMode): MealEntry[] {
  if (mode === 'recomp') {
    return [
      {
        id: 'meal-1',
        name: 'Meal 1: Qareesh, Eggs & Baladi Bread',
        details: '3 whole eggs + 2 egg whites (or 4 whole eggs), 150g qareesh cheese with 1 tsp olive oil & cumin, 1 baladi bread (or 80g oats with milk), 1 banana',
        calories: 720,
        proteinG: 43,
        carbsG: 78,
        fatG: 24,
        eaten: false
      },
      {
        id: 'meal-2',
        name: 'Meal 2: Chicken Pané Cut, Rice & Baladi Salad',
        details: '200g grilled chicken breast (pané cut), 250g cooked Egyptian white rice, tomato/cucumber/onion salad + 1 tbsp olive oil',
        calories: 740,
        proteinG: 52,
        carbsG: 90,
        fatG: 16,
        eaten: false
      },
      {
        id: 'meal-3',
        name: 'Meal 3: Tuna or Qareesh + Sudani & Fruit',
        details: '1 drained can of tuna (or 200g qareesh / plain baladi yogurt), 1 baladi bread (or 2 slices toast), 25g roasted peanuts (sudani), 1 orange or apple',
        calories: 560,
        proteinG: 31,
        carbsG: 72,
        fatG: 15,
        eaten: false
      },
      {
        id: 'meal-4',
        name: 'Meal 4: Ful Medames & Eggs (or Chicken) + Potatoes',
        details: '250g ful medames (or cooked lentils) + 2 boiled eggs (or 150g chicken/minced beef), 300g baked/boiled potatoes (or 220g pasta), 1 tsp olive oil',
        calories: 670,
        proteinG: 26,
        carbsG: 122,
        fatG: 13,
        eaten: false
      }
    ];
  }

  return [
    {
      id: 'meal-1',
      name: 'Meal 1: Qareesh, Eggs & Baladi Bread / Oats',
      details: '3 whole eggs + 2 egg whites (or 4 whole eggs), 150g qareesh cheese with 1 tsp olive oil & cumin, 1.5 baladi bread (or 90g oats with milk), 1 banana',
      calories: 790,
      proteinG: 44,
      carbsG: 95,
      fatG: 25,
      eaten: false
    },
    {
      id: 'meal-2',
      name: 'Meal 2: Chicken Pané Cut, Egyptian Rice & Salad',
      details: '200g grilled chicken breast (pané cut), 300g cooked Egyptian white rice, baladi salad (tomato, cucumber, onion) + 1 tbsp olive oil',
      calories: 810,
      proteinG: 52,
      carbsG: 108,
      fatG: 16,
      eaten: false
    },
    {
      id: 'meal-3',
      name: 'Meal 3: Tuna or Qareesh + Peanuts (Sudani) & Fruit',
      details: '1 drained can of tuna (or 200g qareesh cheese / plain baladi yogurt), 1 baladi bread (or 2 slices toast), 30g roasted peanuts (sudani), 1 orange or banana',
      calories: 620,
      proteinG: 32,
      carbsG: 82,
      fatG: 18,
      eaten: false
    },
    {
      id: 'meal-4',
      name: 'Meal 4: Ful Medames / Lentils + Eggs & Potatoes',
      details: '250g ful medames (or cooked lentils) + 2 boiled eggs (or 150g chicken/minced beef), 350g baked/boiled potatoes (or 250g cooked pasta), 1 tsp olive oil',
      calories: 730,
      proteinG: 32,
      carbsG: 122,
      fatG: 14,
      eaten: false
    }
  ];
}

export interface BudgetFoodSwap {
  food: string;
  serving: string;
  proteinG: string;
  budgetTip: string;
}

export const EGYPT_BUDGET_SWAPS: BudgetFoodSwap[] = [
  {
    food: 'Qareesh Cheese (جبنة قريش)',
    serving: '150 g',
    proteinG: '~20 g protein',
    budgetTip: 'Cheapest dairy protein per gram in Egypt; mix with tomato, cucumber, cumin, and 1 tsp olive oil or flaxseed oil.'
  },
  {
    food: 'Whole Eggs (بيض)',
    serving: '3–4 eggs',
    proteinG: '18–24 g protein',
    budgetTip: 'Buy 30-egg cartons (kartona) wholesale; whole eggs give high-leucine protein plus micronutrients.'
  },
  {
    food: 'Chicken Breast / Pané Cut (صدور فراخ بانيه)',
    serving: '200 g cooked',
    proteinG: '~50 g protein',
    budgetTip: 'Buy raw chicken breasts / pané slices from a local poultry shop and grill or air-fry instead of breaded frying.'
  },
  {
    food: 'Ful Medames & Yellow/Brown Lentils (فول وعدس)',
    serving: '250 g cooked',
    proteinG: '16–19 g protein',
    budgetTip: 'Cook dry ful or lentils in bulk at home and pair with 2 eggs or 100g qareesh for a complete amino acid profile.'
  },
  {
    food: 'Canned Tuna (تونة مصفاة)',
    serving: '1 drained can',
    proteinG: '24–28 g protein',
    budgetTip: 'Buy chunks/light tuna in water or brine when on supermarket discount; great zero-cooking post-workout meal.'
  },
  {
    food: 'Roasted Peanuts (سوداني محمص)',
    serving: '30 g handful',
    proteinG: '~8 g protein + 170 kcal',
    budgetTip: 'Way cheaper than almonds/cashews or imported protein bars for hitting daily calories and healthy fats.'
  },
  {
    food: 'Baladi Bread, Rice & Potatoes (عيش بلدي وأرز وبطاطس)',
    serving: '1 loaf / 250g rice / 300g potatoes',
    proteinG: '5–8 g bonus protein',
    budgetTip: 'Use these low-cost Egyptian staples to scale carbs up or down to match your weekly weight goal.'
  }
];

export const SUPPLEMENT_PROTOCOL = [
  {
    name: 'Sleep Target (Free)',
    dose: '7.5 – 9 hours nightly',
    reason: 'Muscle protein synthesis and growth hormone release peak during deep sleep; under-sleeping directly blunts muscle regain.'
  },
  {
    name: 'Hydration & Electrolytes (Free)',
    dose: '3.0 – 3.5 L water/day + normal salting of meals',
    reason: 'Supports glycogen storage (3g water per 1g muscle glycogen), pumps, and training endurance.'
  },
  {
    name: 'Creatine Monohydrate (Optional if budget allows)',
    dose: '5 g daily (any time, with water or a meal)',
    reason: 'Restores intramuscular phosphocreatine stores, adds 1–2 reps on home sets, and increases cell fullness (Kreider et al., ISSN 2017).'
  }
];
