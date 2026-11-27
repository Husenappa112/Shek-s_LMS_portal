export interface StreakBadge {
  id: string;
  name: string;
  title?: string;
  daysRequired: number;
  tier: string;
  tagline: string;
  description: string;
  iconName: 'flame' | 'star' | 'sparkles' | 'trophy' | 'shield' | 'zap' | 'crown' | 'award' | 'gem' | 'infinity';
  gradient: string;
  borderColor: string;
  bgBadge: string;
  badgeTextColor: string;
  rewardXp: number;
}

export const STREAK_BADGES_CATALOG: StreakBadge[] = [
  {
    id: 'streak-2',
    name: 'Consistor',
    daysRequired: 2,
    tier: 'Bronze Milestone',
    tagline: '2-Day Consistency Spark',
    description: "Awarded for completing 2 consecutive days of daily tech puzzles and active learning on SHEK'sLMS.",
    iconName: 'flame',
    gradient: 'from-amber-600 to-orange-500',
    borderColor: 'border-orange-400',
    bgBadge: 'bg-orange-50 text-orange-800',
    badgeTextColor: 'text-orange-600',
    rewardXp: 100,
  },
  {
    id: 'streak-5',
    name: 'Momentum Igniter',
    daysRequired: 5,
    tier: 'Bronze Plus',
    tagline: '5-Day Habit Builder',
    description: 'Solidified your daily technical training routine across 5 consecutive active days.',
    iconName: 'zap',
    gradient: 'from-amber-500 to-yellow-500',
    borderColor: 'border-yellow-400',
    bgBadge: 'bg-yellow-50 text-yellow-800',
    badgeTextColor: 'text-yellow-600',
    rewardXp: 250,
  },
  {
    id: 'streak-10',
    name: 'Completion Star',
    daysRequired: 10,
    tier: 'Silver Star',
    tagline: '10-Day Double-Digit Milestone',
    description: 'Completed 10 consecutive daily puzzles, course modules, and hands-on laboratory exercises.',
    iconName: 'star',
    gradient: 'from-blue-600 to-indigo-500',
    borderColor: 'border-blue-400',
    bgBadge: 'bg-blue-50 text-blue-800',
    badgeTextColor: 'text-blue-600',
    rewardXp: 500,
  },
  {
    id: 'streak-20',
    name: 'Super Star',
    daysRequired: 20,
    tier: 'Gold Super Star',
    tagline: '20-Day High-Performance Streak',
    description: 'Demonstrated exceptional software engineering discipline with 20 consecutive days of problem solving.',
    iconName: 'sparkles',
    gradient: 'from-amber-500 to-yellow-400',
    borderColor: 'border-amber-400',
    bgBadge: 'bg-amber-50 text-amber-900',
    badgeTextColor: 'text-amber-600',
    rewardXp: 1000,
  },
  {
    id: 'streak-30',
    name: 'Champion',
    daysRequired: 30,
    tier: 'Ruby Champion',
    tagline: '30-Day Monthly Master',
    description: 'Achieved the landmark 30-day streak: an entire calendar month of unbroken technical advancement.',
    iconName: 'trophy',
    gradient: 'from-rose-600 to-red-500',
    borderColor: 'border-rose-400',
    bgBadge: 'bg-rose-50 text-rose-800',
    badgeTextColor: 'text-rose-600',
    rewardXp: 2000,
  },
  {
    id: 'streak-50',
    name: 'Mastery Elite',
    daysRequired: 50,
    tier: 'Emerald Elite',
    tagline: '50-Day Engineering Resilience',
    description: 'Fifty consecutive days of uninterrupted problem solving, architectural design, and quiz excellence.',
    iconName: 'shield',
    gradient: 'from-emerald-600 to-teal-500',
    borderColor: 'border-emerald-400',
    bgBadge: 'bg-emerald-50 text-emerald-800',
    badgeTextColor: 'text-emerald-600',
    rewardXp: 3500,
  },
  {
    id: 'streak-75',
    name: 'Code Virtuoso',
    daysRequired: 75,
    tier: 'Sapphire Virtuoso',
    tagline: '75-Day Unshakable Focus',
    description: 'Proven technical tenacity across 75 days of continuous daily challenges and code execution.',
    iconName: 'award',
    gradient: 'from-cyan-600 to-blue-500',
    borderColor: 'border-cyan-400',
    bgBadge: 'bg-cyan-50 text-cyan-800',
    badgeTextColor: 'text-cyan-600',
    rewardXp: 5000,
  },
  {
    id: 'streak-100',
    name: 'Centurion Scholar',
    daysRequired: 100,
    tier: 'Triple-Digit Legend',
    tagline: '100-Day Centurion Pillar',
    description: 'Earned the triple-digit Centurion title for 100 days of continuous cloud and full-stack study.',
    iconName: 'crown',
    gradient: 'from-purple-600 to-indigo-600',
    borderColor: 'border-purple-400',
    bgBadge: 'bg-purple-50 text-purple-800',
    badgeTextColor: 'text-purple-600',
    rewardXp: 7500,
  },
  {
    id: 'streak-150',
    name: 'Architect Prodigy',
    daysRequired: 150,
    tier: 'Titanium Prodigy',
    tagline: '150-Day System Architect',
    description: '150 days of persistent software architecture, distributed systems design, and kernel mastery.',
    iconName: 'gem',
    gradient: 'from-violet-600 to-fuchsia-600',
    borderColor: 'border-violet-400',
    bgBadge: 'bg-violet-50 text-violet-800',
    badgeTextColor: 'text-violet-600',
    rewardXp: 10000,
  },
  {
    id: 'streak-200',
    name: 'Grandmaster',
    daysRequired: 200,
    tier: 'Obsidian Grandmaster',
    tagline: '200-Day Grandmaster Level',
    description: 'Top 0.1% learning consistency: 200 consecutive days of high-caliber engineering excellence.',
    iconName: 'crown',
    gradient: 'from-amber-600 via-rose-600 to-purple-600',
    borderColor: 'border-amber-400',
    bgBadge: 'bg-amber-50 text-amber-900',
    badgeTextColor: 'text-amber-600',
    rewardXp: 15000,
  },
  {
    id: 'streak-300',
    name: 'Diamond Visionary',
    daysRequired: 300,
    tier: 'Diamond Visionary',
    tagline: '300-Day Diamond Tenacity',
    description: 'Three hundred days of relentless devotion to code craft, algorithms, and cloud scale.',
    iconName: 'gem',
    gradient: 'from-sky-500 via-indigo-500 to-cyan-400',
    borderColor: 'border-sky-400',
    bgBadge: 'bg-sky-50 text-sky-900',
    badgeTextColor: 'text-sky-600',
    rewardXp: 25000,
  },
  {
    id: 'streak-365',
    name: 'Year Legend',
    daysRequired: 365,
    tier: 'Annual Immortal',
    tagline: '365 Days / 1 Full Year Complete',
    description: "A complete 365-day calendar year of uninterrupted technical learning! Immortalized in SHEK's Hall of Fame.",
    iconName: 'trophy',
    gradient: 'from-amber-500 via-yellow-400 to-orange-500',
    borderColor: 'border-amber-400',
    bgBadge: 'bg-amber-50 text-amber-900',
    badgeTextColor: 'text-amber-600',
    rewardXp: 50000,
  },
  {
    id: 'streak-500',
    name: 'Supreme Sovereign',
    daysRequired: 500,
    tier: 'Cosmic Mythic Titan',
    tagline: '500-Day Pinnacle Achievement',
    description: 'The supreme summit of consistency: 500 unbroken days of engineering excellence and daily challenge completion.',
    iconName: 'infinity',
    gradient: 'from-purple-600 via-pink-600 to-amber-500',
    borderColor: 'border-pink-500',
    bgBadge: 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-950',
    badgeTextColor: 'text-purple-700',
    rewardXp: 100000,
  },
];

export interface DailyTechPuzzle {
  id: string;
  dayNumber: number;
  category: string;
  title: string;
  prompt: string;
  codeSnippet?: string;
  options: { id: string; text: string; isCorrect: boolean }[];
  explanation: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

export const DAILY_TECH_PUZZLES: DailyTechPuzzle[] = [
  {
    id: 'puzzle-day-1',
    dayNumber: 1,
    category: 'Cloud Networking & VPCs',
    title: 'CIDR Subnetting Boundary',
    prompt: 'You have a VPC with CIDR 10.0.0.0/16. You need 4 equal public subnets across 2 Availability Zones with maximum address capacity. Which subnet CIDRs should you create?',
    options: [
      { id: 'opt-1', text: '10.0.0.0/18, 10.0.64.0/18, 10.0.128.0/18, 10.0.192.0/18', isCorrect: true },
      { id: 'opt-2', text: '10.0.0.0/24, 10.0.1.0/24, 10.0.2.0/24, 10.0.3.0/24', isCorrect: false },
      { id: 'opt-3', text: '10.0.0.0/20, 10.0.16.0/20, 10.0.32.0/20, 10.0.48.0/20', isCorrect: false },
      { id: 'opt-4', text: '10.0.1.0/16, 10.0.2.0/16, 10.0.3.0/16, 10.0.4.0/16', isCorrect: false },
    ],
    explanation: 'Dividing a /16 prefix (65,536 addresses) into 4 equal subnets adds 2 bits to the mask (16 + 2 = 18). Each /18 contains 16,384 addresses starting at increments of 64 in the 2nd octet (0, 64, 128, 192).',
    difficulty: 'MEDIUM',
  },
  {
    id: 'puzzle-day-2',
    dayNumber: 2,
    category: 'Operating Systems & Concurrency',
    title: 'Race Condition Prevention in C',
    prompt: 'In Linux systems programming, which synchronization primitive avoids busy-waiting (spinning) by putting the requesting thread to sleep until the lock is released?',
    options: [
      { id: 'opt-1', text: 'Spinlock (pthread_spin_lock)', isCorrect: false },
      { id: 'opt-2', text: 'Mutex Lock (pthread_mutex_lock)', isCorrect: true },
      { id: 'opt-3', text: 'Volatile variable flag', isCorrect: false },
      { id: 'opt-4', text: 'Assembly NOP barrier', isCorrect: false },
    ],
    explanation: 'A Mutex puts the blocked thread into a kernel sleep queue (SCHED_WAIT), freeing CPU cycles for other runnable tasks. In contrast, spinlocks continuously poll in a tight loop.',
    difficulty: 'EASY',
  },
  {
    id: 'puzzle-day-3',
    dayNumber: 3,
    category: 'Full-Stack JavaScript & Node.js',
    title: 'Event Loop Microtask Execution Order',
    prompt: 'Consider the code: console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); console.log("D"); What is the printed sequence?',
    codeSnippet: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");',
    options: [
      { id: 'opt-1', text: 'A -> B -> C -> D', isCorrect: false },
      { id: 'opt-2', text: 'A -> D -> C -> B', isCorrect: true },
      { id: 'opt-3', text: 'A -> D -> B -> C', isCorrect: false },
      { id: 'opt-4', text: 'A -> C -> D -> B', isCorrect: false },
    ],
    explanation: 'Synchronous code runs first ("A", "D"). Then microtasks (Promise.then -> "C") run immediately before the next event loop tick. Macrotasks (setTimeout -> "B") execute in the timers phase.',
    difficulty: 'MEDIUM',
  },
  {
    id: 'puzzle-day-4',
    dayNumber: 4,
    category: 'Database Architecture & BigQuery SQL',
    title: 'Window Functions Ranking',
    prompt: 'You need to find top-scoring students per department, ensuring ties receive the same rank and subsequent ranks do NOT skip numbers (e.g., 1, 2, 2, 3). Which function should you use?',
    options: [
      { id: 'opt-1', text: 'ROW_NUMBER()', isCorrect: false },
      { id: 'opt-2', text: 'RANK()', isCorrect: false },
      { id: 'opt-3', text: 'DENSE_RANK()', isCorrect: true },
      { id: 'opt-4', text: 'NTILE(4)', isCorrect: false },
    ],
    explanation: 'DENSE_RANK() assigns identical ranks to tied values without leaving gaps in the ranking sequence (1, 2, 2, 3), whereas RANK() skips values (1, 2, 2, 4).',
    difficulty: 'EASY',
  },
  {
    id: 'puzzle-day-5',
    dayNumber: 5,
    category: 'DevOps & Infrastructure as Code',
    title: 'AWS CloudFormation Rollback Trigger',
    prompt: 'When an AWS CloudFormation stack creation fails due to a subnet resource error, what is CloudFormation default behavior?',
    options: [
      { id: 'opt-1', text: 'Pauses indefinitely and prompts for manual shell recovery', isCorrect: false },
      { id: 'opt-2', text: 'Automatically rolls back and deletes all created resources in the stack', isCorrect: true },
      { id: 'opt-3', text: 'Leaves failed resources in an orphaned state without notification', isCorrect: false },
      { id: 'opt-4', text: 'Converts the failed stack into an AWS Lambda function', isCorrect: false },
    ],
    explanation: 'CloudFormation guarantees atomic stack provisioning: if any resource fails to instantiate, CloudFormation initiates an automated rollback (ROLLBACK_IN_PROGRESS -> ROLLBACK_COMPLETE), cleaning up previously created resources.',
    difficulty: 'EASY',
  },
];

export const STREAK_BADGES = STREAK_BADGES_CATALOG;

export function getBadgeForStreak(streakDays: number): (StreakBadge & { title: string }) | null {
  const eligible = STREAK_BADGES_CATALOG.filter((b) => streakDays >= b.daysRequired);
  if (eligible.length === 0) return null;
  const best = eligible[eligible.length - 1];
  return {
    ...best,
    title: best.name,
  };
}
