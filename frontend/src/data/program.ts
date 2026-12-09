import { WorkoutDayDefinition, WorkoutDayId } from '../types';

export const WORKOUT_DAYS: WorkoutDayDefinition[] = [
  {
    id: 'upper-a',
    dayNumber: 1,
    weekdayLabel: 'Mon',
    shortTitle: 'Upper A',
    title: 'Day 1: Upper A',
    subtitle: 'Horizontal Push + Vertical Pull',
    estimatedMinutes: 45,
    exercises: [
      {
        id: 'standard-weighted-pushups',
        name: 'Standard or Weighted Push-Ups',
        muscleGroup: 'Chest & Triceps',
        targetSets: 4,
        repRange: '10–20',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 120,
        defaultLoadKg: 0,
        loadLabel: 'Backpack (kg)',
        equipmentSetup: 'Hands slightly wider than shoulders, core braced. Wear a backpack once bodyweight reps reach 20.',
        progressionRule: 'Slow 3-sec lower; add backpack weight once you hit 20 reps.',
        videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
        videoCoach: 'Calisthenicmovement'
      },
      {
        id: 'pull-ups-overhand',
        name: 'Pull-Ups (overhand, shoulder-width)',
        muscleGroup: 'Lats & Upper Back',
        targetSets: 4,
        repRange: '6–12',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 150,
        defaultLoadKg: 75,
        loadLabel: 'BW + Bag (kg)',
        equipmentSetup: 'Overhand grip at shoulder width on doorway or wall pull-up bar. Full stretch at bottom, chest toward bar.',
        progressionRule: 'Use slow negatives if under 6 reps; add backpack above 12.',
        videoUrl: 'https://www.youtube.com/watch?v=f2JDJV0AnyY',
        videoCoach: 'Jeff Nippard',
        requiresPullUpBar: true,
        noBarAlternative: {
          name: 'Towel / Table Inverted Rows (Overhand)',
          equipmentSetup: 'Under a sturdy table or bedsheet knotted over a closed door until your pull-up bar arrives.',
          videoUrl: 'https://www.youtube.com/results?search_query=Calisthenicmovement+inverted+row+tutorial',
          videoCoach: 'Calisthenicmovement'
        }
      },
      {
        id: 'decline-pushups',
        name: 'Decline Push-Ups (feet on bed/chair)',
        muscleGroup: 'Upper Chest & Front Delts',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 0,
        loadLabel: 'Backpack (kg)',
        equipmentSetup: 'Elevate feet on bed or chair, keep elbows tucked ~45° and lower chest gently toward floor.',
        progressionRule: 'Targets upper chest and front delts; pause 1 sec at bottom.',
        videoUrl: 'https://www.youtube.com/watch?v=IODxDxX7oi4',
        videoCoach: 'Calisthenicmovement'
      },
      {
        id: 'bodyweight-inverted-rows',
        name: 'Bodyweight Inverted Rows',
        muscleGroup: 'Mid-Back & Rhomboids',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 0,
        loadLabel: 'Backpack (kg)',
        equipmentSetup: 'Under a sturdy table or using a bedsheet/straps hung from your pull-up bar. Keep body rigid like a plank.',
        progressionRule: 'Pull chest to bar/edge; squeeze shoulder blades for 1 sec.',
        videoUrl: 'https://www.youtube.com/results?search_query=Calisthenicmovement+inverted+row+tutorial',
        videoCoach: 'Calisthenicmovement'
      },
      {
        id: 'db-lateral-raises-2kg',
        name: '2 kg Dumbbell Lateral Raises (up to 6 kg/hand)',
        muscleGroup: 'Side Delts',
        targetSets: 4,
        repRange: '20–30',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 2,
        loadLabel: 'Per Hand (kg)',
        equipmentSetup: 'Start with 2 kg dumbbells for strict 20–30 rep sets; add extra 2 kg plates (up to 6 kg/hand) as you progress.',
        progressionRule: 'Strict form, no swinging, 2-sec pause at top until burn.',
        videoUrl: 'https://www.youtube.com/results?search_query=Jeff+Nippard+dumbbell+lateral+raise+form',
        videoCoach: 'Jeff Nippard'
      }
    ]
  },
  {
    id: 'lower-a',
    dayNumber: 2,
    weekdayLabel: 'Tue',
    shortTitle: 'Lower A',
    title: 'Day 2: Lower A + Core',
    subtitle: 'Quad & Glute Focus',
    estimatedMinutes: 45,
    exercises: [
      {
        id: 'bulgarian-split-squat',
        name: 'Bulgarian Split Squats (rear foot on bed/chair)',
        muscleGroup: 'Quads & Glutes',
        targetSets: 4,
        repRange: '10–15 / leg',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 120,
        defaultLoadKg: 10,
        loadLabel: 'Backpack + DBs (kg)',
        equipmentSetup: 'Rear laces on bed/chair. Load backpack with 2 kg dumbbells, filled 1.5 L water bottles, or books.',
        progressionRule: 'Wear loaded backpack; drop knee deep, drive through front heel.',
        videoUrl: 'https://www.youtube.com/results?search_query=Squat+University+Bulgarian+split+squat+tutorial',
        videoCoach: 'Squat University'
      },
      {
        id: 'single-leg-glute-bridge',
        name: 'Single-Leg Glute Bridges (shoulders on couch)',
        muscleGroup: 'Glutes & Posterior Chain',
        targetSets: 3,
        repRange: '12–18 / leg',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 8,
        loadLabel: 'Lap Bag (kg)',
        equipmentSetup: 'Upper back braced on couch edge, drive through planted heel until torso and thigh align.',
        progressionRule: 'Hold 2 sec at full hip extension; rest backpack on lap.',
        videoUrl: 'https://www.youtube.com/results?search_query=Squat+University+single+leg+hip+thrust',
        videoCoach: 'Squat University'
      },
      {
        id: 'tempo-bodyweight-squats',
        name: 'Tempo Bodyweight Squats (or Sissy Squats)',
        muscleGroup: 'Quads',
        targetSets: 3,
        repRange: '15–25',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 0,
        loadLabel: 'Backpack (kg)',
        equipmentSetup: 'Elevate heels slightly on a thin book if ankle mobility is tight; keep tension on quads without resting at lockout.',
        progressionRule: '3-sec descent, 1-sec bottom pause, explosive stand.',
        videoUrl: 'https://www.youtube.com/results?search_query=Renaissance+Periodization+heel+elevated+squat',
        videoCoach: 'Renaissance Periodization'
      },
      {
        id: 'single-leg-calf-raise-a',
        name: 'Single-Leg Calf Raises (on a step or thick book)',
        muscleGroup: 'Calves',
        targetSets: 4,
        repRange: '15–20 / leg',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 2,
        loadLabel: 'DB + Bag (kg)',
        equipmentSetup: 'Ball of foot on a step or thick book, knee straight, light hand balance on wall.',
        progressionRule: 'Full stretch at bottom, 2-sec squeeze at top.',
        videoUrl: 'https://www.youtube.com/results?search_query=Jeff+Nippard+standing+calf+raise+stretch',
        videoCoach: 'Jeff Nippard'
      },
      {
        id: 'hanging-leg-raise',
        name: 'Hanging Knee or Leg Raises (on pull-up bar)',
        muscleGroup: 'Core & Lower Abs',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 60,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup: 'Hang steady from pull-up bar; tilt pelvis upward toward ribs instead of swinging.',
        progressionRule: 'Curl pelvis upward; avoid swinging.',
        videoUrl: 'https://www.youtube.com/results?search_query=Athlean+X+hanging+leg+raise+pelvic+tilt',
        videoCoach: 'Athlean-X',
        requiresPullUpBar: true,
        noBarAlternative: {
          name: 'Floor Reverse Crunches',
          equipmentSetup: 'Lie flat, brace hands against a heavy chair/couch behind head, and curl hips off the floor smoothly.',
          videoUrl: 'https://www.youtube.com/results?search_query=Athlean+X+reverse+crunch+tutorial',
          videoCoach: 'Athlean-X'
        }
      }
    ]
  },
  {
    id: 'recovery-1',
    dayNumber: 3,
    weekdayLabel: 'Wed',
    shortTitle: 'Recovery',
    title: 'Day 3: Active Recovery & Mobility',
    subtitle: 'Steps, Joint Prep & Protein Target',
    estimatedMinutes: 25,
    isRecoveryDay: true,
    recoveryChecklist: [
      {
        id: 'steps-wed',
        title: '8,000 – 10,000 easy steps outdoors',
        detail: 'Low-impact walking clears lower-body soreness from Tuesday without taxing CNS recovery.'
      },
      {
        id: 'mobility-wed',
        title: '10-minute shoulder & hip mobility flow',
        detail: 'Doorway pec stretch (2 × 45s), dead hangs or wall slides (2 × 12), and couch hip-flexor stretch (2 × 45s/side).'
      },
      {
        id: 'protein-wed',
        title: 'Hit 150 g protein & 3+ L water',
        detail: 'Muscle protein synthesis stays elevated for 24–48h after Upper A and Lower A; keep feeding the tissue on off days.'
      },
      {
        id: 'sleep-wed',
        title: '7.5 – 9 hours sleep before Upper B',
        detail: 'Deep sleep drives growth hormone release and sets up fresh pull/push strength for Thursday.'
      }
    ],
    exercises: []
  },
  {
    id: 'upper-b',
    dayNumber: 4,
    weekdayLabel: 'Thu',
    shortTitle: 'Upper B',
    title: 'Day 4: Upper B',
    subtitle: 'Shoulders, Arms & Back Thickness',
    estimatedMinutes: 45,
    exercises: [
      {
        id: 'chin-ups',
        name: 'Chin-Ups (underhand, shoulder-width)',
        muscleGroup: 'Lats & Biceps',
        targetSets: 4,
        repRange: '6–12',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 150,
        defaultLoadKg: 75,
        loadLabel: 'BW + Bag (kg)',
        equipmentSetup: 'Palms facing you at shoulder width on the pull-up bar.',
        progressionRule: 'Heavy biceps and lower-lat builder; full dead hang each rep.',
        videoUrl: 'https://www.youtube.com/watch?v=f2JDJV0AnyY',
        videoCoach: 'Jeff Nippard',
        requiresPullUpBar: true,
        noBarAlternative: {
          name: 'Underhand Heavy Backpack Rows',
          equipmentSetup: 'Load backpack + all 2 kg dumbbells; hinge 45° with palms forward and row toward lower ribs.',
          videoUrl: 'https://www.youtube.com/results?search_query=Jeff+Nippard+bent+over+row+form',
          videoCoach: 'Jeff Nippard'
        }
      },
      {
        id: 'pike-pushups',
        name: 'Pike Push-Ups (hips high, or feet elevated)',
        muscleGroup: 'Shoulders (Overhead Press Pattern)',
        targetSets: 4,
        repRange: '8–15',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 120,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup: 'Set hips high into an inverted V. Shift shoulders forward as head lowers ahead of hands.',
        progressionRule: 'Mimics overhead press for shoulders; lower head ahead of hands.',
        videoUrl: 'https://www.youtube.com/watch?v=paCOGgmLCA0',
        videoCoach: 'Paul Twyman'
      },
      {
        id: 'diamond-pushups',
        name: 'Diamond Push-Ups (or Chair Dips)',
        muscleGroup: 'Triceps & Inner Chest',
        targetSets: 3,
        repRange: '10–18',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 0,
        loadLabel: 'Backpack (kg)',
        equipmentSetup: 'Hands close together beneath mid-chest (or use two sturdy chairs for dips).',
        progressionRule: 'Keep elbows tucked to overload triceps and inner chest.',
        videoUrl: 'https://www.youtube.com/results?search_query=Athlean+X+diamond+push+up+form',
        videoCoach: 'Athlean-X'
      },
      {
        id: 'towel-doorframe-rows',
        name: 'Towel or Doorframe / Table Rows',
        muscleGroup: 'Back Thickness & Rear Arms',
        targetSets: 3,
        repRange: '12–15',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 0,
        loadLabel: 'Backpack (kg)',
        equipmentSetup: 'Loop a towel around your pull-up bar/doorframe or row beneath a sturdy table edge.',
        progressionRule: 'Drive elbows back toward hips; slow 3-sec negative.',
        videoUrl: 'https://www.youtube.com/results?search_query=Calisthenicmovement+inverted+row+tutorial',
        videoCoach: 'Calisthenicmovement'
      },
      {
        id: 'rear-delt-flyes-2kg',
        name: '2 kg Bent-Over Rear-Delt Flyes (up to 6 kg/hand)',
        muscleGroup: 'Rear Delts',
        targetSets: 4,
        repRange: '20–30',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 2,
        loadLabel: 'Per Hand (kg)',
        equipmentSetup: 'Hinge torso parallel to floor; use 2 kg dumbbells for clean 20–30 rep sets (scale to 4–6 kg/hand later).',
        progressionRule: 'Hinge at hips, lift with pinkies up, 1-sec hold at top.',
        videoUrl: 'https://www.youtube.com/results?search_query=Renaissance+Periodization+rear+delt+fly',
        videoCoach: 'Renaissance Periodization'
      }
    ]
  },
  {
    id: 'lower-b',
    dayNumber: 5,
    weekdayLabel: 'Fri',
    shortTitle: 'Lower B',
    title: 'Day 5: Lower B + Core',
    subtitle: 'Hamstring & Posterior Chain Focus',
    estimatedMinutes: 44,
    exercises: [
      {
        id: 'sliding-leg-curls',
        name: 'Sliding Leg Curls (socks on smooth floor or towel)',
        muscleGroup: 'Hamstrings',
        targetSets: 4,
        repRange: '10–15',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 120,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup: 'Lie on smooth tile/wood wearing socks or heels on a towel; keep hips bridged off the floor throughout.',
        progressionRule: 'Bridge hips up, slide heels out slowly, curl back in.',
        videoUrl: 'https://www.youtube.com/results?search_query=Athlean+X+sliding+towel+hamstring+curl',
        videoCoach: 'Athlean-X'
      },
      {
        id: 'reverse-lunges',
        name: 'Reverse Lunges (with loaded backpack)',
        muscleGroup: 'Quads & Glutes',
        targetSets: 4,
        repRange: '12–15 / leg',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 10,
        loadLabel: 'Backpack + DBs (kg)',
        equipmentSetup: 'Wear loaded backpack and hold 2–6 kg dumbbells at your sides; tap rear knee softly to floor.',
        progressionRule: 'Step back smoothly, keep torso slightly leaned forward.',
        videoUrl: 'https://www.youtube.com/results?search_query=Squat+University+reverse+lunge+mechanics',
        videoCoach: 'Squat University'
      },
      {
        id: 'single-leg-rdl',
        name: 'Single-Leg Romanian Deadlifts (holding backpack)',
        muscleGroup: 'Hamstrings & Glutes',
        targetSets: 3,
        repRange: '10–14 / leg',
        rirTarget: '1–2 RIR (Final set to failure)',
        restSeconds: 90,
        defaultLoadKg: 12,
        loadLabel: 'Loaded Bag (kg)',
        equipmentSetup: 'Hold a heavy loaded backpack by its top handle; lightly tap a wall with free hand if needed for balance.',
        progressionRule: 'Hinge hips back with slight knee bend until hamstring stretches.',
        videoUrl: 'https://www.youtube.com/results?search_query=Squat+University+single+leg+RDL+tutorial',
        videoCoach: 'Squat University'
      },
      {
        id: 'single-leg-calf-raise-b',
        name: 'Single-Leg Calf Raises',
        muscleGroup: 'Calves',
        targetSets: 4,
        repRange: '15–20 / leg',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 2,
        loadLabel: 'DB + Bag (kg)',
        equipmentSetup: 'Step or thick book edge, full bottom stretch, straight knee.',
        progressionRule: "Match or beat Tuesday's reps.",
        videoUrl: 'https://www.youtube.com/results?search_query=Jeff+Nippard+standing+calf+raise+stretch',
        videoCoach: 'Jeff Nippard'
      },
      {
        id: 'hollow-body-plank',
        name: 'Hollow Body Hold or Plank (log seconds in Reps)',
        muscleGroup: 'Core Bracing',
        targetSets: 3,
        repRange: '45–60 sec',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup: 'Lie on back, tuck knees slightly if needed so lower back stays glued to floor. Enter seconds held in the Reps box.',
        progressionRule: 'Press lower back flat into the floor; brace hard.',
        videoUrl: 'https://www.youtube.com/results?search_query=Calisthenicmovement+hollow+body+hold+tutorial',
        videoCoach: 'Calisthenicmovement'
      }
    ]
  },
  {
    id: 'recovery-2',
    dayNumber: 6,
    weekdayLabel: 'Sat',
    shortTitle: 'Recovery',
    title: 'Day 6: Active Recovery & Mobility',
    subtitle: 'Hamstring Flush, Steps & Nutrition',
    estimatedMinutes: 25,
    isRecoveryDay: true,
    recoveryChecklist: [
      {
        id: 'steps-sat',
        title: '8,000 – 10,000 easy steps',
        detail: 'Promotes blood flow to hamstrings and glutes after Friday Lower B.'
      },
      {
        id: 'mobility-sat',
        title: 'Thoracic extension & hamstring stretch',
        detail: '2 × 45s standing pike/hamstring fold + 2 × 10 thoracic rotations per side.'
      },
      {
        id: 'protein-sat',
        title: 'Maintain 150 g protein & 2,950 kcal',
        detail: 'Do not drop protein on weekend rest days — weekend consistency is where muscle regain compounds.'
      }
    ],
    exercises: []
  },
  {
    id: 'rest-sun',
    dayNumber: 7,
    weekdayLabel: 'Sun',
    shortTitle: 'Full Rest',
    title: 'Day 7: Full Rest & Weekly Check-In',
    subtitle: 'Weigh-In, Backpack Prep & Deep Recovery',
    estimatedMinutes: 15,
    isRecoveryDay: true,
    recoveryChecklist: [
      {
        id: 'weighin-sun',
        title: 'Morning fasted weigh-in on Diet tab',
        detail: 'Target +0.2 to +0.35 kg per week. If gaining faster, trim 150–200 kcal of rice/bread; if flat for 2 weeks, add 150 kcal.'
      },
      {
        id: 'prep-sun',
        title: 'Prep backpack load & Egyptian staples for Monday',
        detail: 'Check next week’s progression target (+1 rep or +2 kg in backpack) and restock eggs, qareesh, chicken, and ful.'
      },
      {
        id: 'sleep-sun',
        title: '8+ hours sleep for Monday Day 1 Upper A',
        detail: 'Full rest day — arrive at Monday’s session completely recovered.'
      }
    ],
    exercises: []
  }
];

export const WEEKLY_SPLIT_SCHEDULE = WORKOUT_DAYS.map((d) => ({
  day: d.weekdayLabel,
  label: `${d.title}`
}));

export function getDayForCurrentWeekday(): WorkoutDayId {
  // JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  const map: Record<number, WorkoutDayId> = {
    1: 'upper-a',
    2: 'lower-a',
    3: 'recovery-1',
    4: 'upper-b',
    5: 'lower-b',
    6: 'recovery-2',
    0: 'rest-sun'
  };
  return map[new Date().getDay()] ?? 'upper-a';
}
