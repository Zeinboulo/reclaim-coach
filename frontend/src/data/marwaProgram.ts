import { WorkoutDayDefinition, WorkoutDayId } from '../types';
import { ScienceCitation } from './science';

export const MARWA_WORKOUT_DAYS: WorkoutDayDefinition[] = [
  {
    id: 'upper-a',
    dayNumber: 1,
    weekdayLabel: 'Mon',
    shortTitle: 'Glutes & Quads',
    title: 'Day 1: Glutes & Quads Foundation',
    subtitle: 'Peak Contraction + Squat Pattern + Abs',
    estimatedMinutes: 55,
    exercises: [
      {
        id: 'marwa-hip-thrust',
        name: 'Barbell / Smith Machine Hip Thrust',
        muscleGroup: 'Glutes Peak Contraction',
        targetSets: 4,
        repRange: '8–12',
        rirTarget: '1–2 RIR (Final set near failure)',
        restSeconds: 120,
        defaultLoadKg: 40,
        loadLabel: 'Bar + Plates (kg)',
        equipmentSetup:
          'Upper-back shoulder blades on bench edge, shins vertical at lockout, chin tucked and ribs braced down.',
        progressionRule: 'Posterior pelvic tilt + 1-sec hard squeeze at top; add 2.5–5 kg once all 4 sets reach 12 reps.',
        videoUrl: 'https://www.youtube.com/watch?v=xDmFkJxPzeM',
        videoCoach: 'Jeff Nippard / Form'
      },
      {
        id: 'marwa-bss',
        name: 'Glute-Biased Bulgarian Split Squats',
        muscleGroup: 'Glutes & Quads Stretch',
        targetSets: 3,
        repRange: '10–12 / leg',
        rirTarget: '1–2 RIR (Final set near failure)',
        restSeconds: 120,
        defaultLoadKg: 10,
        loadLabel: 'Per Hand (kg)',
        equipmentSetup:
          'Slightly longer stance from bench, torso hinged forward ~20° over front thigh, knee tracking smoothly.',
        progressionRule: 'Slight forward torso lean (~20°), vertical shin, drive through front midfoot/heel.',
        videoUrl: 'https://www.youtube.com/watch?v=2C-uNgKwPLE',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-leg-press',
        name: 'High-Foot Sled Leg Press',
        muscleGroup: 'Glutes & Quads',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1–2 RIR',
        restSeconds: 90,
        defaultLoadKg: 60,
        loadLabel: 'Plates (kg)',
        equipmentSetup:
          'Place feet high and slightly wider than shoulder-width on the sled; lower deep without tailbone curling off pad.',
        progressionRule: '2-sec controlled lowering, stop just shy of knee lockout to keep tension on glutes & quads.',
        videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-hip-abduction',
        name: 'Seated Hip Abduction Machine',
        muscleGroup: 'Upper Glutes / Glute Medius',
        targetSets: 3,
        repRange: '15–20',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 35,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Sit back flat or hinge slightly forward gripping handles to bias upper glute shelf without lower-back swing.',
        progressionRule: '1-sec pause at wide open peak, slow 2-sec return without slamming stack.',
        videoUrl: 'https://www.youtube.com/watch?v=G_8LItOiZ0Q',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-cable-crunch',
        name: 'Kneeling Cable Rope Crunches',
        muscleGroup: 'Abs — Weighted Spinal Flexion',
        targetSets: 3,
        repRange: '12–15',
        rirTarget: '1 RIR',
        restSeconds: 60,
        defaultLoadKg: 20,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Kneel a couple feet from high pulley holding rope beside temples; freeze hips stacked over knees.',
        progressionRule: 'Curl ribs down toward pelvis vertebra by vertebra — avoid sitting glutes back toward heels.',
        videoUrl: 'https://www.youtube.com/watch?v=AV5PmZJIrrw',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-dead-bug',
        name: 'Dead Bugs (Deep Waist Bracing)',
        muscleGroup: 'Deep Core / Transverse Abdominis',
        targetSets: 3,
        repRange: '10 / side',
        rirTarget: '0–1 RIR (Strict control)',
        restSeconds: 45,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup:
          'Lie flat on mat, arms up, knees bent 90°. Press lower back firmly against floor throughout.',
        progressionRule: 'Exhale slowly on every opposite arm/leg reach to train deep transverse abdominis corset bracing.',
        videoUrl: 'https://www.youtube.com/watch?v=I5xbsA71v1A',
        videoCoach: 'Kristy Lee Wilson'
      }
    ]
  },
  {
    id: 'lower-a',
    dayNumber: 2,
    weekdayLabel: 'Tue',
    shortTitle: 'Upper & Waist',
    title: 'Day 2: Upper Posture, Back Taper & Waist Core',
    subtitle: 'Hourglass Proportion + Posture + Anti-Rotation',
    estimatedMinutes: 45,
    exercises: [
      {
        id: 'marwa-lat-pulldown',
        name: 'Lat Pulldown (Wide / Neutral Grip)',
        muscleGroup: 'Lats — Hourglass Waist Taper',
        targetSets: 3,
        repRange: '10–12',
        rirTarget: '1–2 RIR',
        restSeconds: 90,
        defaultLoadKg: 25,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Thigh pad snug, grip slightly wider than shoulders, chest proud with a gentle upper-back arch.',
        progressionRule: 'Builds gentle upper-back width so the waist looks visually smaller; drive elbows down toward pockets.',
        videoUrl: 'https://www.youtube.com/watch?v=CAwf7n6Luuc',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-incline-db-press',
        name: 'Incline Dumbbell Press',
        muscleGroup: 'Upper Chest & Front Delts',
        targetSets: 3,
        repRange: '10–12',
        rirTarget: '1–2 RIR',
        restSeconds: 90,
        defaultLoadKg: 8,
        loadLabel: 'Per Hand (kg)',
        equipmentSetup:
          '30° incline bench, shoulder blades tucked back and down, elbows angled ~45° from torso.',
        progressionRule: 'Smooth 2-sec stretch toward upper chest; press up without shrugging shoulders.',
        videoUrl: 'https://www.youtube.com/watch?v=8iPEnn-ltC8',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-seated-cable-row',
        name: 'Seated Cable Row',
        muscleGroup: 'Mid-Back & Posture',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1–2 RIR',
        restSeconds: 90,
        defaultLoadKg: 25,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Neutral V-bar or close-grip handle, knees soft, torso tall and stable without excessive swinging.',
        progressionRule: 'Pull to lower ribs with proud chest; 1-sec scapular squeeze for tall posture.',
        videoUrl: 'https://www.youtube.com/watch?v=GZbfZ033f74',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-lateral-raises',
        name: 'Dumbbell Lateral Raises',
        muscleGroup: 'Side Delts — Hourglass Frame',
        targetSets: 3,
        repRange: '15–20',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 4,
        loadLabel: 'Per Hand (kg)',
        equipmentSetup:
          'Slight forward lean, soft elbows, raise dumbbells out in a 30° scapular plane just above shoulder height.',
        progressionRule: 'Strict control with zero hip momentum; 2-sec lowering phase.',
        videoUrl: 'https://www.youtube.com/watch?v=3VcKaXpzqRo',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-pallof-press',
        name: 'Standing Cable Pallof Press',
        muscleGroup: 'Anti-Rotation Waist Stability',
        targetSets: 3,
        repRange: '12 / side',
        rirTarget: '1 RIR',
        restSeconds: 45,
        defaultLoadKg: 7.5,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Stand sideways to a chest-height cable pulley, athletic stance, glutes and ribs stacked.',
        progressionRule: 'Press handle straight out and resist rotation for 2 sec — tightens waist without bulking obliques.',
        videoUrl: 'https://www.youtube.com/watch?v=AH_QZLm_0-s',
        videoCoach: 'Form Demo'
      }
    ]
  },
  {
    id: 'recovery-1',
    dayNumber: 3,
    weekdayLabel: 'Wed',
    shortTitle: 'Incline & Core',
    title: 'Day 3: Active Recovery, Incline Walk & Waist Mobility',
    subtitle: 'Low-Impact Fat Oxidation + Hip Opening',
    estimatedMinutes: 30,
    isRecoveryDay: true,
    recoveryChecklist: [
      {
        id: 'marwa-incline-wed',
        title: '20–30 min incline treadmill walk (or 8,000–10,000 steps)',
        detail: '8–10% incline at 4.5–5.0 km/h burns energy and keeps glutes recovering cleanly without joint fatigue.'
      },
      {
        id: 'marwa-mobility-wed',
        title: '10-minute hip flexor, pigeon glute & hamstring mobility',
        detail: '2 × 45s couch hip-flexor stretch per side + 2 × 45s pigeon stretch per glute + gentle hamstring fold.'
      },
      {
        id: 'marwa-vacuum-wed',
        title: '3 × 20–30s stomach vacuum / diaphragmatic exhale drills',
        detail: 'Full exhale, draw navel gently toward spine without holding breath tension — reinforces deep TVA waist tone.'
      },
      {
        id: 'marwa-recovery-wed',
        title: 'Hit daily protein goal, 2.5+ L water & 8 hours sleep',
        detail: 'Tissue remodeling peaks between lower-body sessions; hydration keeps performance sharp for Thursday.'
      }
    ],
    exercises: []
  },
  {
    id: 'upper-b',
    dayNumber: 4,
    weekdayLabel: 'Thu',
    shortTitle: 'Glutes & Hams',
    title: 'Day 4: Glutes & Hamstrings Stretch Focus',
    subtitle: 'Lengthened Tension + Upper Glute Shelf + Lower Abs',
    estimatedMinutes: 52,
    exercises: [
      {
        id: 'marwa-rdl',
        name: 'Barbell or Dumbbell Romanian Deadlift (RDL)',
        muscleGroup: 'Glutes & Hamstrings Stretch',
        targetSets: 4,
        repRange: '8–10',
        rirTarget: '1–2 RIR',
        restSeconds: 120,
        defaultLoadKg: 35,
        loadLabel: 'Total Load (kg)',
        equipmentSetup:
          'Soft 15° knee bend fixed throughout; keep bar/dumbbells shaving right along thighs and shins.',
        progressionRule: 'Push hips straight back slowly until hips stop moving back (deep hamstring/glute stretch), then snap hips forward.',
        videoUrl: 'https://www.youtube.com/watch?v=JCXUYuzwNrM',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-back-ext',
        name: '45° Glute-Focused Back Extension',
        muscleGroup: 'Glutes & Posterior Chain',
        targetSets: 3,
        repRange: '12–15',
        rirTarget: '1–2 RIR',
        restSeconds: 90,
        defaultLoadKg: 10,
        loadLabel: 'Plate / DB (kg)',
        equipmentSetup:
          'Set pad just below hip crease, turn toes outward ~45°, keep upper back slightly rounded and chin tucked.',
        progressionRule: 'Drive from glutes up to a flat hip-extension line (stop before hyperextending lower back).',
        videoUrl: 'https://www.youtube.com/watch?v=ph3pddpKzzw',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-seated-leg-curl',
        name: 'Seated Leg Curl Machine',
        muscleGroup: 'Hamstrings — Long-Length Growth',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1 RIR',
        restSeconds: 90,
        defaultLoadKg: 30,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Lock lap pad firmly over thighs, set ankle roller just above heels, lean slightly forward if desired.',
        progressionRule: 'Maeo et al. (2021) proved seated beats lying curls (~14% vs ~9% hamstring growth); control full stretch.',
        videoUrl: 'https://www.youtube.com/watch?v=ELOCsoDSmrg',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-cable-kickback',
        name: 'Cable Glute Kickbacks',
        muscleGroup: 'Glute Max & Upper Glute Shelf',
        targetSets: 3,
        repRange: '12–15 / leg',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 10,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Low pulley ankle cuff, hinge ~30° bracing hands lightly on tower, keep standing knee softly bent.',
        progressionRule: 'Kick back and slightly out (~15–20°) without arching lower back; hold 1-sec squeeze at peak.',
        videoUrl: 'https://www.youtube.com/watch?v=SqO-VUEak2M',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-hanging-leg-raise',
        name: "Captain's Chair / Hanging Knee-to-Leg Raises",
        muscleGroup: 'Lower Abs',
        targetSets: 3,
        repRange: '10–15',
        rirTarget: '1 RIR',
        restSeconds: 60,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup:
          "Brace forearms cleanly on captain's chair pads or hang dead-still from bar.",
        progressionRule: 'Curl pelvis upward toward ribs at top rather than swinging legs for hip flexors.',
        videoUrl: 'https://www.youtube.com/watch?v=hdng3Nm1x_E',
        videoCoach: 'Form Demo'
      }
    ]
  },
  {
    id: 'lower-b',
    dayNumber: 5,
    weekdayLabel: 'Fri',
    shortTitle: 'Glute Pump & Abs',
    title: 'Day 5: Glute Shape, Unilateral Legs & Abs',
    subtitle: 'Paused Thrust + Unilateral Glutes + Deep Core',
    estimatedMinutes: 50,
    exercises: [
      {
        id: 'marwa-hip-thrust-b',
        name: 'Barbell / Smith Machine Hip Thrust (Pump & Pause)',
        muscleGroup: 'Glutes Horizontal Peak',
        targetSets: 3,
        repRange: '10–12',
        rirTarget: '1–2 RIR',
        restSeconds: 120,
        defaultLoadKg: 35,
        loadLabel: 'Bar + Plates (kg)',
        equipmentSetup:
          'Slightly lighter weight than Monday for crisp pelvic lockouts and zero lower-back takeover.',
        progressionRule: '2-sec pause at top lockout on every rep with knees pushed gently outward.',
        videoUrl: 'https://www.youtube.com/watch?v=xDmFkJxPzeM',
        videoCoach: 'Jeff Nippard / Form'
      },
      {
        id: 'marwa-step-ups',
        name: 'Controlled Glute Step-Ups (or Reverse Lunges)',
        muscleGroup: 'Glutes & Quads Unilateral',
        targetSets: 3,
        repRange: '10–12 / leg',
        rirTarget: '1–2 RIR',
        restSeconds: 90,
        defaultLoadKg: 8,
        loadLabel: 'Per Hand (kg)',
        equipmentSetup:
          'Use a mid-shin to knee-height box next to a rack handle for balance; lean torso forward toward front knee.',
        progressionRule: 'Push strictly through the top foot without bouncing off back toes; lower slowly for 2–3 sec.',
        videoUrl: 'https://www.youtube.com/watch?v=dQqApCGd5Ss',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-hip-abduction-b',
        name: 'Seated Hip Abduction Machine',
        muscleGroup: 'Upper Glutes / Glute Medius',
        targetSets: 3,
        repRange: '15–20',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 35,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Stay anchored cleanly in the seat with steady breathing.',
        progressionRule: "Beat Monday's reps or add 2.5–5 kg while keeping slow controlled return.",
        videoUrl: 'https://www.youtube.com/watch?v=G_8LItOiZ0Q',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-calf-raises',
        name: 'Standing Machine Calf Raises',
        muscleGroup: 'Calves — Lengthened Stretch',
        targetSets: 3,
        repRange: '15–20',
        rirTarget: '0–1 RIR',
        restSeconds: 60,
        defaultLoadKg: 30,
        loadLabel: 'Stack (kg)',
        equipmentSetup:
          'Balls of feet on block with straight knees for maximum gastrocnemius stretch.',
        progressionRule: '2-sec deep stretch at bottom (Kassiano et al. 2023 showed lengthened stretch maximizes calf growth in women).',
        videoUrl: 'https://www.youtube.com/watch?v=gwLzBJYoWlI',
        videoCoach: 'Form Demo'
      },
      {
        id: 'marwa-hollow-hold',
        name: 'Hollow Body Hold or RKC Plank (log seconds in Reps)',
        muscleGroup: 'Deep Core & Waist Tone',
        targetSets: 3,
        repRange: '40–60 sec',
        rirTarget: '0–1 RIR',
        restSeconds: 45,
        defaultLoadKg: 0,
        loadLabel: 'Added Load (kg)',
        equipmentSetup:
          'Press lower back flat into floor (bent knees if back lifts). Enter seconds held inside the Reps column.',
        progressionRule: 'Brace ribs down and squeeze glutes hard for tight waistline control.',
        videoUrl: 'https://www.youtube.com/watch?v=LlDNef_Ztsc',
        videoCoach: 'Form Demo'
      }
    ]
  },
  {
    id: 'recovery-2',
    dayNumber: 6,
    weekdayLabel: 'Sat',
    shortTitle: 'Recovery',
    title: 'Day 6: Active Recovery & Scenic Walk',
    subtitle: 'Partner Walk, Glute Flush & Hydration',
    estimatedMinutes: 30,
    isRecoveryDay: true,
    recoveryChecklist: [
      {
        id: 'marwa-walk-sat',
        title: '8,000 – 10,000 steps or scenic walk with Zein',
        detail: 'Easy walking boosts blood flow to sore glutes & hamstrings while strengthening recovery consistency.'
      },
      {
        id: 'marwa-flow-sat',
        title: 'Glute & hamstring mobility flow',
        detail: '2 × 45s figure-4 stretch + 2 × 45s gentle standing hamstring stretch + hip circles.'
      },
      {
        id: 'marwa-nutrition-sat',
        title: 'Hit daily protein & 2.5+ L water',
        detail: 'Steady protein across 3–4 meals preserves toned shape and fuels recovery over the weekend.'
      }
    ],
    exercises: []
  },
  {
    id: 'rest-sun',
    dayNumber: 7,
    weekdayLabel: 'Sun',
    shortTitle: 'Check-In',
    title: 'Day 7: Full Rest & Couple Weekly Check-In',
    subtitle: 'Review History Together & Plan Progression',
    estimatedMinutes: 15,
    isRecoveryDay: true,
    recoveryChecklist: [
      {
        id: 'marwa-review-sun',
        title: 'Review weekly logged workouts together on the History tab',
        detail: 'Celebrate completed sessions together and confirm both partners hit their weekly target days.'
      },
      {
        id: 'marwa-plan-sun',
        title: 'Plan next week’s +1 rep or +2.5 kg progression',
        detail: 'Pick 2 priority lifts (e.g., Hip Thrust & RDL) to push by 1 extra clean rep or small plate jump next week.'
      },
      {
        id: 'marwa-sleep-sun',
        title: '8+ hours deep sleep before Monday Glutes & Quads',
        detail: 'Arrive rested and hydrated for Day 1.'
      }
    ],
    exercises: []
  }
];

export const MARWA_SCIENCE_CITATIONS: ScienceCitation[] = [
  {
    pillar: 'Hip Thrust + Squat Vectors = Complete Glute Growth',
    claim:
      'In a 9-week MRI randomized trial, Barbell Hip Thrusts and Back Squats produced equal gluteus maximus growth across upper, middle, and lower regions, while squats added extra quad & adductor development and hip thrusts isolated the glutes cleanly with less systemic fatigue.',
    study: 'Plotkin, Contreras, Henselmans, Schoenfeld et al. (2023), Frontiers in Physiology.',
    takeaway:
      'Combining Hip Thrusts (peak horizontal tension) with Bulgarian Split Squats, Leg Press & RDLs (deep stretch) builds balanced glute fullness without burning out.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/37885973/'
  },
  {
    pillar: 'Seated Leg Curl Beats Lying Curl via Long-Length Tension',
    claim:
      'In a 12-week within-subject MRI study, seated leg curls (hips flexed, placing hamstrings at longer muscle lengths) produced ~14% whole-hamstring hypertrophy versus ~9% for prone curls.',
    study: 'Maeo et al. (2021), Med Sci Sports Exerc.',
    takeaway:
      'Thursday uses Seated Leg Curls + RDLs + 45° Back Extensions to load glutes and hamstrings maximally under stretch.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/33009197/'
  },
  {
    pillar: 'Waist Definition & Why Spot Reduction Is a Myth',
    claim:
      'Six weeks of 5×/week targeted abdominal training improved core muscular endurance, but MRI/body-comp measures showed zero localized belly-fat or waist circumference reduction.',
    study: 'Vispute et al. (2011), J Strength Cond Res.',
    takeaway:
      'Instead of high-rep oblique twists or weighted side bends (which thicken the waist), Marwa uses deep TVA bracing (Dead Bugs, Vacuums), Anti-Rotation (Pallof Press), and Upper-Back Taper (Lat Pulldown) paired with progressive Cable Crunches.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/21804427/'
  },
  {
    pillar: '3×/Week Lower-Body Frequency & Recovery Advantage',
    claim:
      'Training muscles 2–3× per week with 10–18 quality working sets beats single weekly bro-splits (effect size 0.49 vs 0.30). Spreading glute sets across Mon/Thu/Fri prevents excessive soreness while keeping stimulus fresh.',
    study: 'Schoenfeld et al. (2016), Sports Med; Schoenfeld et al. (2017), J Sports Sci.',
    takeaway:
      'Marwa trains lower body/glutes 3× weekly (Mon, Thu, Fri) with Tuesday dedicated to posture/back taper so legs recover smoothly.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/27102172/'
  },
  {
    pillar: 'Stretch-Mediated Lower-Body Hypertrophy in Women',
    claim:
      'A randomized trial in young women found that emphasizing the deep stretched portion of calf raises produced significantly greater gastrocnemius hypertrophy than shorter range training.',
    study: 'Kassiano et al. (2023), J Strength Cond Res.',
    takeaway:
      'Hold a smooth 1–2 second stretch at the bottom of RDLs, Bulgarian Split Squats, Seated Leg Curls, and Calf Raises for superior shaping.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Kassiano+2023+Greater+Gastrocnemius+Muscle+Hypertrophy'
  }
];

export const MARWA_COACH_PRINCIPLES = [
  {
    coach: 'Dr. Bret Contreras ("The Glute Guy" — Rule of Thirds)',
    detail:
      'Load glutes across all 3 force vectors: Horizontal Peak Contraction (Hip Thrust), Vertical Stretch (Bulgarian Split Squat, RDL, Back Extension), and Lateral / Abduction Shelf (Seated Hip Abduction & Cable Kickback).'
  },
  {
    coach: 'Jeff Nippard (3×/Week Glute & Hourglass Blueprint)',
    detail:
      'Spread 14–16 weekly glute sets over Mon/Thu/Fri for higher rep quality and lower fatigue, while dedicating Tuesday to Lat Pulldowns + Lateral Raises to create a sculpted upper-back taper that accentuates a smaller waist.'
  },
  {
    coach: 'Waist-Safe Core Rule (Vispute 2011 + TVA Bracing)',
    detail:
      'Skip heavy dumbbell side bends and Russian twists that bulk obliques. Combine deep Transverse Abdominis bracing (Dead Bugs, Hollow Holds, Vacuums), Anti-Rotation (Pallof Press), and progressive Rope Crunches.'
  }
];

export function getMarwaDayForCurrentWeekday(): WorkoutDayId {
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
