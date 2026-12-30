export interface ChallengeQuestion {
  id: string;
  number: number;
  domain: 'Python' | 'SQL' | 'Data Structures' | 'Machine Learning' | 'Computer Vision' | 'Problem Solving';
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  timeLimitSec: number;
  xpReward: number;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/**
 * Six optional technical mini-game challenges for World 6: Challenge Dimension.
 */
export const CHALLENGES_DATA: ChallengeQuestion[] = [
  {
    id: 'ch-python',
    number: 1,
    domain: 'Python',
    title: 'Python Logic Puzzle',
    difficulty: 'Easy',
    timeLimitSec: 30,
    xpReward: 75,
    prompt: 'What does this list comprehension output?',
    codeSnippet: 'nums = [1, 2, 3, 4, 5]\nprint([x * x for x in nums if x % 2 == 1])',
    options: ['[2, 4]', '[1, 9, 25]', '[1, 4, 9, 16, 25]', '[3, 6, 15]'],
    correctIndex: 1,
    explanation: 'It squares only the odd numbers (1, 3, 5), producing [1, 9, 25].',
  },
  {
    id: 'ch-sql',
    number: 2,
    domain: 'SQL',
    title: 'SQL Query Challenge',
    difficulty: 'Medium',
    timeLimitSec: 35,
    xpReward: 90,
    prompt: 'Which SQL clause filters grouped aggregate rows (for example, keeping departments with COUNT(*) > 5)?',
    codeSnippet: 'SELECT dept_id, COUNT(*) AS total\nFROM employees\nGROUP BY dept_id\n??? COUNT(*) > 5;',
    options: ['WHERE', 'ORDER BY', 'HAVING', 'DISTINCT'],
    correctIndex: 2,
    explanation: 'WHERE filters individual rows before grouping; HAVING filters aggregated groups after GROUP BY.',
  },
  {
    id: 'ch-dsa',
    number: 3,
    domain: 'Data Structures',
    title: 'Data Structure Puzzle',
    difficulty: 'Medium',
    timeLimitSec: 30,
    xpReward: 90,
    prompt: 'Which data structure follows Last-In, First-Out (LIFO) ordering and is ideal for undo history and DFS?',
    options: ['Queue', 'Stack', 'Hash Set', 'Min-Heap'],
    correctIndex: 1,
    explanation: 'A Stack pops the most recently pushed item first (LIFO).',
  },
  {
    id: 'ch-ml',
    number: 4,
    domain: 'Machine Learning',
    title: 'Machine Learning Knowledge',
    difficulty: 'Medium',
    timeLimitSec: 35,
    xpReward: 100,
    prompt: 'A classifier scores 99% accuracy on training data but only 61% on unseen validation data. What is happening?',
    options: ['Underfitting', 'Overfitting', 'Zero Variance', 'Data Normalization'],
    correctIndex: 1,
    explanation: 'A large gap between high training accuracy and low validation accuracy indicates overfitting.',
  },
  {
    id: 'ch-cv',
    number: 5,
    domain: 'Computer Vision',
    title: 'Computer Vision Challenge',
    difficulty: 'Hard',
    timeLimitSec: 35,
    xpReward: 110,
    prompt: 'In MediaPipe Hands (used in SIXTHSENSE), how many 3D landmarks are tracked per detected hand?',
    options: ['12 landmarks', '16 landmarks', '21 landmarks', '68 landmarks'],
    correctIndex: 2,
    explanation: 'MediaPipe Hands tracks 21 anatomical landmarks per hand (wrist plus 4 joints per finger).',
  },
  {
    id: 'ch-ps',
    number: 6,
    domain: 'Problem Solving',
    title: 'Problem-Solving Mission',
    difficulty: 'Hard',
    timeLimitSec: 40,
    xpReward: 120,
    prompt: 'You must find whether any two numbers in an unsorted array of length n sum to target T in O(n) average time. What approach works best?',
    options: [
      'Nested loops checking every pair',
      'Store seen values in a Hash Set while scanning once',
      'Bubble sort the array then scan linearly',
      'Binary search without sorting first',
    ],
    correctIndex: 1,
    explanation: 'Checking if (T - x) is already in a Hash Set solves Two-Sum in a single O(n) average pass.',
  },
];
