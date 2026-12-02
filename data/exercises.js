// Kamus latihan MusclePulse. Skema sesuai PROJECT_SPEC.md bagian 3.B.
// bodyweightFactor hanya untuk category "bodyweight".
// perHand: true = beban dumbbell dimasukkan per tangan (volume dikali 2); false = barbell, kabel, mesin, beban tubuh, dll.
// distanceMode (kardio): 'pace' = tampilkan pace menit:detik /km; 'speed' = tampilkan kecepatan km/jam.
// bodyweightFactor: Push-Up 0.65 & Dip 0.9 (permintaan user), default 0.7 untuk gerakan beban tubuh lain,
// Pull-Up 1.0 & Bodyweight Squat 0.67 (nilai spesifikasi, dipertahankan).
const EXERCISES_DATA = [
  // ── Weighted (beban eksternal) ──
  {
    id: 'bench-press',
    name: 'Bench Press',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders'],
    description: 'Berbaring di bangku datar, turunkan barbel ke dada secara terkontrol, lalu dorong kembali hingga lengan lurus.'
  },
  {
    id: 'incline-dumbbell-press',
    name: 'Incline Dumbbell Press',
    perHand: true,
    category: 'weighted',
    primaryMuscle: 'Chest',
    secondaryMuscles: ['Shoulders', 'Triceps'],
    description: 'Berbaring di bangku miring 30–45 derajat, dorong dua dumbel ke atas dari sisi dada bagian atas.'
  },
  {
    id: 'barbell-row',
    name: 'Barbell Row',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Upper Back & Lats',
    secondaryMuscles: ['Biceps', 'Forearms'],
    description: 'Condongkan badan sekitar 45 derajat, tarik barbel ke arah perut bawah dengan punggung tetap lurus.'
  },
  {
    id: 'overhead-press',
    name: 'Overhead Press',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Shoulders',
    secondaryMuscles: ['Triceps', 'Core & Abs'],
    description: 'Berdiri tegak, dorong barbel dari depan dada ke atas kepala hingga lengan lurus.'
  },
  {
    id: 'dumbbell-lateral-raise',
    name: 'Dumbbell Lateral Raise',
    perHand: true,
    category: 'weighted',
    primaryMuscle: 'Shoulders',
    secondaryMuscles: [],
    description: 'Angkat dumbel ke samping hingga sejajar bahu dengan siku sedikit ditekuk.'
  },
  {
    id: 'barbell-curl',
    name: 'Barbell Curl',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Biceps',
    secondaryMuscles: ['Forearms'],
    description: 'Tekuk siku dan angkat barbel ke arah bahu tanpa mengayunkan badan.'
  },
  {
    id: 'triceps-pushdown',
    name: 'Triceps Pushdown',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Triceps',
    secondaryMuscles: [],
    description: 'Dengan kabel di posisi tinggi, dorong gagang ke bawah hingga lengan lurus sementara siku tetap rapat di samping tubuh.'
  },
  {
    id: 'wrist-curl',
    name: 'Dumbbell Wrist Curl',
    perHand: true,
    category: 'weighted',
    primaryMuscle: 'Forearms',
    secondaryMuscles: [],
    description: 'Letakkan lengan bawah di atas paha atau bangku, lalu tekuk pergelangan tangan naik-turun dengan beban ringan.'
  },
  {
    id: 'barbell-back-squat',
    name: 'Barbell Back Squat',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Hamstrings & Glutes', 'Core & Abs'],
    description: 'Letakkan barbel di punggung atas, turunkan pinggul hingga paha sejajar lantai atau lebih rendah, lalu berdiri kembali.'
  },
  {
    id: 'romanian-deadlift',
    name: 'Romanian Deadlift',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Hamstrings & Glutes',
    secondaryMuscles: ['Upper Back & Lats', 'Forearms'],
    description: 'Dengan lutut sedikit ditekuk, engsel di pinggul sambil menurunkan barbel dekat tungkai, lalu kembali berdiri.'
  },
  {
    id: 'standing-calf-raise',
    name: 'Standing Calf Raise',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Calves',
    secondaryMuscles: [],
    description: 'Berdiri dengan beban di bahu atau pada mesin, naik berjinjit penuh lalu turun perlahan hingga tumit berada di bawah.'
  },
  {
    id: 'cable-crunch',
    name: 'Cable Crunch',
    perHand: false,
    category: 'weighted',
    primaryMuscle: 'Core & Abs',
    secondaryMuscles: [],
    description: 'Berlutut di depan kabel tinggi, tekuk tubuh ke bawah dengan mengontraksikan perut, bukan dengan menarik pinggul.'
  },

  {
    id: 'dumbbell-bicep-curl',
    name: 'Dumbbell Bicep Curl',
    perHand: true,
    category: 'weighted',
    primaryMuscle: 'Biceps',
    secondaryMuscles: ['Forearms'],
    description: 'Berdiri tegak dengan dumbel di kedua tangan, tekuk siku dan angkat dumbel ke arah bahu tanpa mengayunkan badan.'
  },
  {
    id: 'dumbbell-row',
    name: 'Dumbbell Row',
    perHand: true,
    category: 'weighted',
    primaryMuscle: 'Upper Back & Lats',
    secondaryMuscles: ['Biceps', 'Shoulders'],
    description: 'Tumpu satu tangan dan lutut di bangku, tarik dumbel ke arah pinggul dengan siku dekat tubuh, lalu turunkan terkontrol.'
  },

  // ── Bodyweight (beban tubuh) ──
  {
    id: 'pull-up',
    name: 'Pull-Up',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Upper Back & Lats',
    secondaryMuscles: ['Biceps', 'Forearms'],
    bodyweightFactor: 1.0,
    description: 'Gantung pada palang dengan genggaman selebar bahu, tarik tubuh hingga dagu melewati palang, lalu turunkan secara terkontrol.'
  },
  {
    id: 'dip',
    name: 'Dip',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders'],
    bodyweightFactor: 0.9,
    description: 'Tumpu tubuh pada palang paralel, turunkan badan hingga bahu sedikit di bawah siku, lalu dorong kembali ke atas.'
  },
  {
    id: 'push-up',
    name: 'Push-Up',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Chest',
    secondaryMuscles: ['Triceps', 'Shoulders', 'Core & Abs'],
    bodyweightFactor: 0.65,
    description: 'Tumpu tubuh pada telapak tangan dan ujung kaki dengan badan lurus, turunkan dada mendekati lantai, lalu dorong kembali.'
  },
  {
    id: 'pike-push-up',
    name: 'Pike Push-Up',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Shoulders',
    secondaryMuscles: ['Triceps'],
    bodyweightFactor: 0.7,
    description: 'Dari posisi pinggul ditekuk membentuk huruf V terbalik, turunkan kepala ke arah lantai lalu dorong kembali ke atas.'
  },
  {
    id: 'bodyweight-squat',
    name: 'Bodyweight Squat',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Hamstrings & Glutes', 'Core & Abs'],
    bodyweightFactor: 0.67,
    description: 'Berdiri dengan kaki selebar bahu, turunkan pinggul ke belakang dan bawah, lalu berdiri kembali dengan tumit tetap menapak.'
  },
  {
    id: 'walking-lunge',
    name: 'Walking Lunge',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Hamstrings & Glutes'],
    bodyweightFactor: 0.7,
    description: 'Langkahkan satu kaki ke depan dan turunkan lutut belakang mendekati lantai, lalu lanjutkan melangkah bergantian.'
  },
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Hamstrings & Glutes',
    secondaryMuscles: ['Core & Abs'],
    bodyweightFactor: 0.7,
    description: 'Berbaring dengan lutut ditekuk, angkat pinggul hingga tubuh membentuk garis lurus dari bahu ke lutut, lalu turunkan.'
  },
  {
    id: 'bodyweight-calf-raise',
    name: 'Bodyweight Calf Raise',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Calves',
    secondaryMuscles: [],
    bodyweightFactor: 0.7,
    description: 'Berdiri di tepi anak tangga, naik berjinjit penuh lalu turun perlahan hingga tumit berada di bawah tepi.'
  },
  {
    id: 'inverted-row',
    name: 'Inverted Row',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Upper Back & Lats',
    secondaryMuscles: ['Biceps', 'Forearms'],
    bodyweightFactor: 0.7,
    description: 'Berbaring di bawah palang yang rendah, tarik dada ke arah palang dengan badan lurus, lalu turunkan kembali.'
  },
  {
    id: 'hanging-leg-raise',
    name: 'Hanging Leg Raise',
    perHand: false,
    category: 'bodyweight',
    primaryMuscle: 'Core & Abs',
    secondaryMuscles: ['Forearms'],
    bodyweightFactor: 0.7,
    description: 'Bergantung pada palang, angkat kaki lurus ke depan hingga sejajar pinggul tanpa mengayunkan badan.'
  },

  // ── Isometric (tahanan statis) ──
  {
    id: 'plank',
    name: 'Plank',
    perHand: false,
    category: 'isometric',
    primaryMuscle: 'Core & Abs',
    secondaryMuscles: ['Shoulders'],
    description: 'Tahan posisi papan dengan siku di bawah bahu dan tubuh lurus dari kepala hingga tumit.'
  },
  {
    id: 'side-plank',
    name: 'Side Plank',
    perHand: false,
    category: 'isometric',
    primaryMuscle: 'Core & Abs',
    secondaryMuscles: ['Shoulders'],
    description: 'Tahan tubuh dalam posisi miring, bertumpu pada satu lengan dan sisi kaki.'
  },
  {
    id: 'dead-hang',
    name: 'Dead Hang',
    perHand: false,
    category: 'isometric',
    primaryMuscle: 'Forearms',
    secondaryMuscles: ['Upper Back & Lats'],
    description: 'Bergantung pada palang dengan lengan lurus dan bahu aktif, tahan posisi selama durasi target.'
  },
  {
    id: 'hollow-body-hold',
    name: 'Hollow Body Hold',
    perHand: false,
    category: 'isometric',
    primaryMuscle: 'Core & Abs',
    secondaryMuscles: [],
    description: 'Berbaring, angkat bahu dan kaki sedikit dari lantai dengan punggung bawah tetap menempel lantai.'
  },

  // ── Cardio (jarak & durasi) ──
  {
    id: 'running',
    name: 'Lari',
    perHand: false,
    distanceMode: 'pace',
    category: 'cardio',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Hamstrings & Glutes', 'Calves'],
    description: 'Lari dengan intensitas stabil. Dicatat berdasarkan jarak (km) dan durasi (menit).'
  },
  {
    id: 'cycling',
    name: 'Bersepeda',
    perHand: false,
    distanceMode: 'speed',
    category: 'cardio',
    primaryMuscle: 'Quadriceps',
    secondaryMuscles: ['Hamstrings & Glutes', 'Calves'],
    description: 'Bersepeda dengan intensitas stabil. Dicatat berdasarkan jarak (km) dan durasi (menit).'
  },
  {
    id: 'rowing-machine',
    name: 'Rowing Machine',
    perHand: false,
    distanceMode: 'speed',
    category: 'cardio',
    primaryMuscle: 'Upper Back & Lats',
    secondaryMuscles: ['Hamstrings & Glutes', 'Biceps'],
    description: 'Dayung pada mesin rowing dengan ritme stabil. Dicatat berdasarkan jarak (km) dan durasi (menit).'
  }
];
