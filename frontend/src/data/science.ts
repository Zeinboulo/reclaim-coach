export interface ScienceCitation {
  pillar: string;
  claim: string;
  study: string;
  takeaway: string;
  url: string;
}

export const SCIENCE_CITATIONS: ScienceCitation[] = [
  {
    pillar: 'Muscle Memory & Rapid Retraining',
    claim: 'A randomized controlled trial compared 20 weeks of continuous training against taking a 10-week complete break followed by retraining. Trainees who paused rapidly regained lost size and strength within the first 5 weeks, finishing equal to continuous lifters.',
    study: 'Halonen et al. (2024), Scand J Med Sci Sports; Hulmi, Halonen & Sharples (2025), J Physiol.',
    takeaway: 'Because you already built a lean athletic base before your break, expect most lost size and strength back in 6 to 10 weeks.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/39364857/'
  },
  {
    pillar: 'Push-Ups Equal Low-Load Bench Press',
    claim: 'In an 8-week trial, push-ups taken to failure produced virtually identical increases in chest muscle thickness (17.0 mm to 20.8 mm) and triceps growth as a 40% 1RM barbell bench press.',
    study: 'Kikuchi & Nakazato (2017), J Exerc Sci Fit.',
    takeaway: 'Deficit and backpack-weighted push-ups build real chest and triceps mass at home when pushed close to failure.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/29541130/'
  },
  {
    pillar: 'Low-Load Hypertrophy Meta-Analysis',
    claim: 'Across 21 studies, loads of 60% 1RM or less yielded the same muscle hypertrophy as heavy gym weights (>60% 1RM) whenever sets were taken close to muscular failure.',
    study: 'Schoenfeld et al. (2017), J Strength Cond Res.',
    takeaway: 'Your 2–6 kg dumbbells for high-rep lateral raises/rear delts and weighted backpack sets trigger full high-threshold fiber recruitment.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28834797/'
  },
  {
    pillar: 'Twice-Weekly Frequency & 10+ Sets',
    claim: 'Training each muscle group twice per week produced significantly greater hypertrophy than once weekly (effect size 0.49 vs. 0.30), and 10+ hard weekly sets per muscle outperformed lower volumes.',
    study: 'Schoenfeld et al. (2016), Sports Med; Schoenfeld et al. (2017), J Sports Sci.',
    takeaway: 'The 4-day Upper/Lower split hits every muscle group twice per week with 10 to 14 quality working sets.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/'
  },
  {
    pillar: 'Inter-Set Rest Intervals',
    claim: 'Resting >60–90 seconds (and 2–2.5 minutes on compound lifts) preserves total volume load across sets and outperforms very short (<60s) rest periods for growth.',
    study: 'Singer, Schoenfeld et al. (2024), Front Sports Act Living.',
    takeaway: 'Use the built-in Rest Timer: 120–150s on Pull-Ups, Split Squats, and Push-Ups; 60–75s on Lateral Raises, Curls, and Calves.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Singer+2024+rest+interval+duration+hypertrophy'
  },
  {
    pillar: 'Protein Threshold & Lean Surplus',
    claim: 'Across 49 studies (1,863 participants), resistance-trained fat-free mass gains plateaued around 1.62 g/kg/day of protein, paired with a conservative ~350–475 kcal/day surplus.',
    study: 'Morton et al. (2018), Br J Sports Med; Slater et al. (2019), Front Nutr.',
    takeaway: 'At 75 kg, 150 g protein/day (from affordable qareesh, eggs, chicken, ful, lentils, and tuna) + ~250–350 kcal surplus rebuilds muscle cleanly.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28698222/'
  },
  {
    pillar: 'Optional Creatine Monohydrate',
    claim: 'Creatine monohydrate (5 g/day) is the single most researched, safe supplement for restoring muscle fullness and increasing high-intensity rep capacity.',
    study: 'Kreider et al. (2017), J Int Soc Sports Nutr (ISSN Position Stand).',
    takeaway: 'Optional if budget allows: 5 g/day without loading adds 1–2 reps per set and restores intracellular hydration.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28615996/'
  }
];

export const EIGHT_WEEK_ROADMAP = [
  {
    phase: 'Weeks 1–2: Re-entry',
    focus: 'Stop 2–3 reps shy of failure (2–3 RIR) on every set so tendons, joints, and connective tissue reacclimate without crippling soreness.'
  },
  {
    phase: 'Weeks 3–6: Muscle Memory Surge',
    focus: 'Keep 1–2 RIR on early sets and push your final set of each exercise to clean technical failure. Beat your previous log by +1 rep or a slower 3-second negative.'
  },
  {
    phase: 'Weeks 7–8: Overload Phase',
    focus: 'Add 2–5 kg inside your backpack for push-ups, pull-ups, chin-ups, and split squats, or advance to harder leverage (feet-elevated pike push-ups, archer push-ups).'
  }
];
