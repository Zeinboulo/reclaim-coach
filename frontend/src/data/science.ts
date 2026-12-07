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
    claim: 'A 10–16 week break does not erase your long-term hypertrophy potential. Previously trained muscle retains epigenetic priming, myonuclei, and proteomic memory traces.',
    study: 'Halonen et al. (2024), Scand J Med Sci Sports; Hulmi, Halonen & Sharples (2025), J Physiol; Seaborne et al. (2018), Sci Rep.',
    takeaway: 'Because you trained consistently 4 months ago, expect most of your size, fullness, and strength to return within 6–8 weeks of structured retraining.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Halonen+2024+periodic+resistance+training+retraining'
  },
  {
    pillar: 'Low-Load Hypertrophy & Push-Ups',
    claim: 'Loads from 30% to 85% 1RM produce statistically equivalent muscle hypertrophy when sets are taken close to momentary muscular failure (0–2 RIR).',
    study: 'Schoenfeld et al. (2017), J Strength Cond Res; Kikuchi & Nakazato (2017), J Exerc Sci Fit (Push-ups vs. 40% 1RM Bench Press).',
    takeaway: 'Your 6 kg dumbbells and weighted-backpack push-ups build just as much muscle as barbell lifts when pushed into the 10–22 rep range near failure.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+2017+low+load+high+load+hypertrophy'
  },
  {
    pillar: 'Stretch-Mediated Hypertrophy',
    claim: 'Training a muscle at long muscle lengths (deep stretched bottom position) amplifies mechanical tension and regional muscle growth.',
    study: 'Pedrosa et al. (2023) & Wolf et al. (2023), Int J Strength Cond / Eur J Sport Sci.',
    takeaway: 'That is why Upper A/B and Lower A/B use deficit push-ups on books, overhead triceps extensions, deficit single-leg calf raises, and deep Bulgarian split squats.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Wolf+2023+range+of+motion+hypertrophy'
  },
  {
    pillar: 'Training Frequency & Weekly Volume',
    claim: 'Hitting each muscle twice per week distributes 10–16 quality working sets per muscle without excessive single-session junk volume.',
    study: 'Schoenfeld, Ogborn & Krieger (2016), Sports Med; Schoenfeld et al. (2019), J Sports Sci.',
    takeaway: 'A 4-day Upper/Lower split hits every muscle group every 3–4 days, maximizing muscle protein synthesis frequency.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Schoenfeld+2016+resistance+training+frequency+hypertrophy'
  },
  {
    pillar: 'Inter-Set Rest Intervals',
    claim: 'Resting >60–90 seconds (and 2–2.5 minutes on compound lifts) outperforms short <60s rests for hypertrophy by preserving rep volume across sets.',
    study: 'Singer, Schoenfeld et al. (2024), Front Sports Act Living (Bayesian meta-analysis).',
    takeaway: 'Use the built-in Rest Timer: 120–150s on Pull-Ups, Split Squats, and Weighted Push-Ups; 60–75s on Lateral Raises, Curls, and Calves.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Singer+2024+rest+interval+duration+hypertrophy'
  },
  {
    pillar: 'Protein Ceiling & Lean Surplus',
    claim: 'Fat-free mass gains plateau around 1.62 g/kg/day of total protein (~122 g/day at 75 kg, with 150 g/day covering the 95% upper bound), paired with a modest ~250–300 kcal surplus.',
    study: 'Morton et al. (2018), Br J Sports Med; Slater et al. (2019), Front Nutr.',
    takeaway: 'At 23 yrs / 178 cm / 75 kg, 2,900 kcal and 150g protein fuels rapid lean regain without adding unwanted belly fat.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28698222/'
  },
  {
    pillar: 'Creatine Monohydrate',
    claim: 'Creatine monohydrate (5 g/day) is the single most effective legal ergogenic supplement for lean mass accrual and high-rep training capacity.',
    study: 'Kreider et al. (2017), J Int Soc Sports Nutr (ISSN Position Stand).',
    takeaway: 'Take 5 g every day without cycling or loading needed; expect +1–1.5 kg intracellular muscle water and faster rep progression in 2–3 weeks.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/28615996/'
  }
];
