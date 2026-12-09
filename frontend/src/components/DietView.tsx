import { useMemo, useState } from 'react';
import { Calculator, Check, Droplets, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { createDefaultMeals, DIET_TARGETS, EGYPT_BUDGET_SWAPS, SUPPLEMENT_PROTOCOL } from '../data/diet';
import { DietDay, DietMode, MacroTargets, MealEntry } from '../types';
import { getMacroTotals, getTodayIso } from '../utils/heatmap';

interface DietViewProps {
  dietDays: Record<string, DietDay>;
  defaultMode: DietMode;
  customTargets?: MacroTargets;
  onChangeDefaultMode: (mode: DietMode) => void;
  onSaveCustomTargets: (targets: MacroTargets | undefined) => void;
  onUpdateDietDay: (date: string, nextDay: DietDay) => void;
}

export function DietView({
  dietDays,
  defaultMode,
  customTargets,
  onChangeDefaultMode,
  onSaveCustomTargets,
  onUpdateDietDay
}: DietViewProps) {
  const [selectedDate, setSelectedDate] = useState<string>(getTodayIso());
  const [customName, setCustomName] = useState('');
  const [customCals, setCustomCals] = useState('350');
  const [customProtein, setCustomProtein] = useState('25');
  const [customCarbs, setCustomCarbs] = useState('40');
  const [customFat, setCustomFat] = useState('10');

  // Personal Mifflin-St Jeor Calculator state
  const [calcWeight, setCalcWeight] = useState(75);
  const [calcHeight, setCalcHeight] = useState(178);
  const [calcAge, setCalcAge] = useState(23);
  const [calcActivity, setCalcActivity] = useState(1.55);
  const [calcSurplus, setCalcSurplus] = useState(250);

  const calculatedTargets = useMemo<MacroTargets>(() => {
    const bmr = 10 * calcWeight + 6.25 * calcHeight - 5 * calcAge + 5;
    const tdee = Math.round(bmr * calcActivity);
    const calories = Math.round((tdee + calcSurplus) / 10) * 10;
    const proteinG = Math.round(calcWeight * 2.0);
    const fatG = Math.round(calcWeight * 1.0);
    const carbsG = Math.max(80, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
    return { calories, proteinG, carbsG, fatG };
  }, [calcWeight, calcHeight, calcAge, calcActivity, calcSurplus]);

  const currentDay: DietDay = dietDays[selectedDate] ?? {
    date: selectedDate,
    mode: defaultMode,
    meals: createDefaultMeals(defaultMode),
    waterMl: 0,
    creatineTaken: false,
    bodyweightKg: null
  };

  const targets = customTargets ?? DIET_TARGETS[currentDay.mode].targets;
  const totals = getMacroTotals(currentDay);

  const commit = (updated: DietDay) => {
    onUpdateDietDay(selectedDate, updated);
  };

  const toggleMeal = (mealId: string) => {
    commit({
      ...currentDay,
      meals: currentDay.meals.map((m) => (m.id === mealId ? { ...m, eaten: !m.eaten } : m))
    });
  };

  const deleteMeal = (mealId: string) => {
    commit({
      ...currentDay,
      meals: currentDay.meals.filter((m) => m.id !== mealId)
    });
  };

  const switchMode = (mode: DietMode) => {
    onChangeDefaultMode(mode);
    onSaveCustomTargets(undefined);
    const anyEaten = currentDay.meals.some((m) => m.eaten);
    commit({
      ...currentDay,
      mode,
      meals: anyEaten ? currentDay.meals : createDefaultMeals(mode)
    });
  };

  const resetTemplateMeals = () => {
    commit({
      ...currentDay,
      meals: createDefaultMeals(currentDay.mode)
    });
  };

  const handleAddMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const entry: MealEntry = {
      id: `meal-${Date.now()}`,
      name: customName.trim(),
      calories: Math.max(0, Number(customCals) || 0),
      proteinG: Math.max(0, Number(customProtein) || 0),
      carbsG: Math.max(0, Number(customCarbs) || 0),
      fatG: Math.max(0, Number(customFat) || 0),
      eaten: true
    };
    commit({
      ...currentDay,
      meals: [...currentDay.meals, entry]
    });
    setCustomName('');
  };

  const quickFoods = [
    { name: '2 Boiled Eggs', calories: 145, proteinG: 12, carbsG: 1, fatG: 10 },
    { name: '150g Qareesh Cheese', calories: 145, proteinG: 20, carbsG: 3, fatG: 5 },
    { name: '100g Grilled Chicken', calories: 165, proteinG: 31, carbsG: 0, fatG: 3.5 },
    { name: '1 Baladi Bread', calories: 220, proteinG: 7, carbsG: 44, fatG: 1.5 },
    { name: '30g Roasted Sudani', calories: 175, proteinG: 8, carbsG: 5, fatG: 15 },
    { name: '1 Banana', calories: 105, proteinG: 1, carbsG: 27, fatG: 0 }
  ];

  const handleQuickAdd = (item: (typeof quickFoods)[number]) => {
    commit({
      ...currentDay,
      meals: [
        ...currentDay.meals,
        {
          id: `meal-${Date.now()}`,
          name: item.name,
          calories: item.calories,
          proteinG: item.proteinG,
          carbsG: item.carbsG,
          fatG: item.fatG,
          eaten: true
        }
      ]
    });
  };

  const scale = (val: number, max: number) => Math.min(1, Math.max(0, val / Math.max(max, 1)));
  const calRingRatio = scale(totals.calories, targets.calories);
  const calRadius = 36;
  const calCircumference = 2 * Math.PI * calRadius;
  const calRemaining = Math.max(0, targets.calories - totals.calories);
  const proteinRemaining = Math.max(0, targets.proteinG - totals.proteinG);

  return (
    <section>
      <div className="hero-banner">
        <div>
          <div className="hero-kicker">Egyptian Budget Nutrition</div>
          <h1 className="hero-title">Diet & Recovery Log</h1>
          <p className="hero-desc">
            Affordable Egyptian staples (qareesh cheese, eggs, chicken pané cut, ful, lentils, tuna, peanuts, baladi bread, rice) to hit {targets.proteinG} g protein and fuel rapid muscle regain.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <label htmlFor="diet-date" style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>
            Date
          </label>
          <input
            id="diet-date"
            type="date"
            className="input tabular"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || getTodayIso())}
          />
        </div>
      </div>

      <div className="workout-toolbar" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(['regain', 'recomp'] as DietMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={`btn btn-sm ${!customTargets && currentDay.mode === mode ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => switchMode(mode)}
            >
              {DIET_TARGETS[mode].label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)' }}>
          {customTargets
            ? `Custom target active: ${customTargets.calories} kcal, ${customTargets.proteinG}g protein, ${customTargets.carbsG}g carbs, ${customTargets.fatG}g fat`
            : DIET_TARGETS[currentDay.mode].summary}
        </div>
      </div>

      <div className="diet-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="panel panel-pad">
            <div className="calorie-hero">
              <div className="calorie-ring-wrap">
                <svg className="calorie-ring-svg" width="88" height="88" viewBox="0 0 88 88" aria-hidden="true">
                  <circle cx="44" cy="44" r={calRadius} fill="none" stroke="var(--border-strong)" strokeWidth="8" />
                  <circle
                    cx="44"
                    cy="44"
                    r={calRadius}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={calCircumference}
                    strokeDashoffset={calCircumference * (1 - calRingRatio)}
                    style={{ transition: 'stroke-dashoffset 260ms var(--ease-out)' }}
                  />
                </svg>
                <div className="calorie-ring-center tabular">
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{Math.round(calRingRatio * 100)}%</div>
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>kcal</div>
                </div>
              </div>
              <div>
                <h2 style={{ fontSize: 18, marginBottom: 4 }}>Daily Macro Progress</h2>
                <div className="tabular" style={{ fontSize: 13.5, color: 'var(--muted)' }}>
                  Remaining today: <strong style={{ color: 'var(--ink)' }}>{calRemaining} kcal</strong> and <strong style={{ color: 'var(--accent)' }}>{proteinRemaining} g protein</strong>
                </div>
              </div>
            </div>

            <div className="macro-grid">
              <div className="macro-item">
                <div className="macro-head">
                  <span>Calories</span>
                  <span className="macro-value">{totals.calories} / {targets.calories} kcal</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ transform: `scaleX(${scale(totals.calories, targets.calories)})` }} />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span>Protein</span>
                  <span className="macro-value">{totals.proteinG} / {targets.proteinG} g</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill protein" style={{ transform: `scaleX(${scale(totals.proteinG, targets.proteinG)})` }} />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span>Carbohydrates</span>
                  <span className="macro-value">{totals.carbsG} / {targets.carbsG} g</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill carbs" style={{ transform: `scaleX(${scale(totals.carbsG, targets.carbsG)})` }} />
                </div>
              </div>

              <div className="macro-item">
                <div className="macro-head">
                  <span>Fats</span>
                  <span className="macro-value">{totals.fatG} / {targets.fatG} g</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill fat" style={{ transform: `scaleX(${scale(totals.fatG, targets.fatG)})` }} />
                </div>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2 style={{ fontSize: 17 }}>Daily Egyptian Meal Plan</h2>
              <button type="button" className="btn btn-secondary btn-sm" onClick={resetTemplateMeals}>
                <RotateCcw size={13} />
                <span>Reset template meals</span>
              </button>
            </div>

            <div>
              {currentDay.meals.map((meal) => (
                <div key={meal.id} className={`meal-row ${meal.eaten ? 'eaten' : ''}`}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <button
                      type="button"
                      className={`check-btn ${meal.eaten ? 'done' : ''}`}
                      aria-label={`Toggle ${meal.name}`}
                      onClick={() => toggleMeal(meal.id)}
                    >
                      <Check size={16} />
                    </button>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14.5 }}>{meal.name}</div>
                      {meal.details && (
                        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{meal.details}</div>
                      )}
                      <div className="tabular" style={{ fontSize: 12.5, color: 'var(--ink)', marginTop: 4, fontWeight: 600 }}>
                        {meal.calories} kcal | {meal.proteinG}g P | {meal.carbsG}g C | {meal.fatG}g F
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    aria-label={`Remove ${meal.name}`}
                    onClick={() => deleteMeal(meal.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="panel panel-pad">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>Affordable Egyptian Protein & Carb Swaps</h2>
            <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
              Mix and match any of these budget-friendly local foods to hit 150 g protein without needing expensive supplements or imported groceries.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {EGYPT_BUDGET_SWAPS.map((item) => (
                <div key={item.food} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 13.5 }}>{item.food} ({item.serving})</strong>
                    <span className="tabular" style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent)' }}>{item.proteinG}</span>
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 2 }}>{item.budgetTip}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="panel panel-pad">
            <h2 style={{ fontSize: 17, marginBottom: 12 }}>Daily Check-In</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <label className="toggle-label" style={{ padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8 }}>
                <input
                  type="checkbox"
                  checked={currentDay.creatineTaken}
                  onChange={(e) => commit({ ...currentDay, creatineTaken: e.target.checked })}
                />
                <span>5 g Creatine Monohydrate taken today (optional)</span>
              </label>

              <div style={{ padding: '12px', border: '1px solid var(--border)', borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <span style={{ fontWeight: 600, fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Droplets size={15} /> Water intake
                  </span>
                  <span className="tabular" style={{ fontWeight: 700 }}>{(currentDay.waterMl / 1000).toFixed(2)} / 3.50 L</span>
                </div>
                <div className="progress-track" style={{ marginBottom: 10 }}>
                  <div className="progress-fill" style={{ transform: `scaleX(${scale(currentDay.waterMl, 3500)})` }} />
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => commit({ ...currentDay, waterMl: currentDay.waterMl + 250 })}
                  >
                    +250 ml
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => commit({ ...currentDay, waterMl: currentDay.waterMl + 500 })}
                  >
                    +500 ml
                  </button>
                  {currentDay.waterMl > 0 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => commit({ ...currentDay, waterMl: 0 })}
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="field">
                <label htmlFor="bw-input">Morning bodyweight (kg, fasted — aim +0.2–0.35 kg/wk)</label>
                <input
                  id="bw-input"
                  type="number"
                  step="0.1"
                  min="40"
                  max="200"
                  placeholder="75.0"
                  className="input tabular"
                  value={currentDay.bodyweightKg ?? ''}
                  onChange={(e) => {
                    const val = e.target.value === '' ? null : Number(e.target.value);
                    commit({ ...currentDay, bodyweightKg: val });
                  }}
                />
              </div>
            </div>
          </div>

          <div className="panel panel-pad">
            <h2 style={{ fontSize: 17, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Calculator size={16} /> Personal Calorie & Macro Calculator
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
              <div className="field">
                <label htmlFor="calc-wt">Weight (kg)</label>
                <input id="calc-wt" type="number" className="input tabular" value={calcWeight} onChange={(e) => setCalcWeight(Number(e.target.value) || 75)} />
              </div>
              <div className="field">
                <label htmlFor="calc-ht">Height (cm)</label>
                <input id="calc-ht" type="number" className="input tabular" value={calcHeight} onChange={(e) => setCalcHeight(Number(e.target.value) || 178)} />
              </div>
              <div className="field">
                <label htmlFor="calc-age">Age</label>
                <input id="calc-age" type="number" className="input tabular" value={calcAge} onChange={(e) => setCalcAge(Number(e.target.value) || 23)} />
              </div>
              <div className="field">
                <label htmlFor="calc-act">Activity level</label>
                <select id="calc-act" className="input" value={calcActivity} onChange={(e) => setCalcActivity(Number(e.target.value))}>
                  <option value={1.375}>Light (1.375)</option>
                  <option value={1.55}>Active / 4x lift (1.55)</option>
                  <option value={1.725}>Very Active (1.725)</option>
                </select>
              </div>
            </div>

            <div className="field" style={{ marginTop: 10 }}>
              <label htmlFor="calc-surplus" className="tabular">Daily surplus: +{calcSurplus} kcal (0 = maintenance, +350 = lean regain)</label>
              <input
                id="calc-surplus"
                type="range"
                min={0}
                max={450}
                step={50}
                value={calcSurplus}
                onChange={(e) => setCalcSurplus(Number(e.target.value))}
              />
            </div>

            <div
              className="tabular"
              style={{
                marginTop: 10,
                padding: '9px 11px',
                borderRadius: 7,
                background: 'var(--surface-2)',
                border: '1px solid var(--border)',
                fontSize: 13,
                fontWeight: 600
              }}
            >
              Result: {calculatedTargets.calories} kcal | {calculatedTargets.proteinG}g P | {calculatedTargets.carbsG}g C | {calculatedTargets.fatG}g F
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => onSaveCustomTargets(calculatedTargets)}>
                Apply calculated targets
              </button>
              {customTargets && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => onSaveCustomTargets(undefined)}>
                  Reset to preset
                </button>
              )}
            </div>
          </div>

          <form className="panel panel-pad" onSubmit={handleAddMeal}>
            <h2 style={{ fontSize: 17, marginBottom: 8 }}>Quick-Add or Log Extra Food</h2>
            <div className="quick-add-chips">
              {quickFoods.map((item) => (
                <button key={item.name} type="button" className="chip-btn" onClick={() => handleQuickAdd(item)}>
                  + {item.name}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="field">
                <label htmlFor="food-name">Food / meal name</label>
                <input
                  id="food-name"
                  className="input"
                  placeholder="e.g., 2 boiled eggs + 1 baladi bread"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                <div className="field">
                  <label htmlFor="food-kcal">Calories</label>
                  <input id="food-kcal" type="number" className="input tabular" value={customCals} onChange={(e) => setCustomCals(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="food-p">Protein (g)</label>
                  <input id="food-p" type="number" className="input tabular" value={customProtein} onChange={(e) => setCustomProtein(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="food-c">Carbs (g)</label>
                  <input id="food-c" type="number" className="input tabular" value={customCarbs} onChange={(e) => setCustomCarbs(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="food-f">Fat (g)</label>
                  <input id="food-f" type="number" className="input tabular" value={customFat} onChange={(e) => setCustomFat(e.target.value)} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary" style={{ marginTop: 4 }}>
                <Plus size={15} />
                <span>Add to {selectedDate}</span>
              </button>
            </div>
          </form>

          <div className="panel panel-pad">
            <h2 style={{ fontSize: 17, marginBottom: 10 }}>Recovery & Supplement Non-Negotiables</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {SUPPLEMENT_PROTOCOL.map((item) => (
                <div key={item.name} style={{ borderBottom: '1px solid var(--border)', paddingBottom: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name} — {item.dose}</div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>{item.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
