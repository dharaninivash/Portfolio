import type { SkillItem } from './types';

/**
 * Only substantiated skills specified for the Knowledge Kingdom (World 2).
 */
export const SKILLS_DATA: SkillItem[] = [
  {
    id: 'python',
    name: 'Python',
    category: 'Languages',
    worldStage: '2-1: Python Forest',
    description: 'Primary language for AI/ML experiments, computer vision pipelines, and desktop tooling.',
  },
  {
    id: 'java',
    name: 'Java',
    category: 'Languages',
    worldStage: '2-2: Java Fortress',
    description: 'Object-oriented programming validated by Oracle Certified Professional: Java SE 11 Developer.',
  },
  {
    id: 'c',
    name: 'C',
    category: 'Languages',
    worldStage: '2-2: Java Fortress',
    description: 'Systems programming fundamentals, memory awareness, and algorithmic problem solving.',
  },
  {
    id: 'sql',
    name: 'SQL',
    category: 'Data & Databases',
    worldStage: '2-3: Database Dungeon',
    description: 'Relational querying and schema fundamentals validated by Oracle Database SQL Certified Specialist.',
  },
  {
    id: 'data-science',
    name: 'Data Science',
    category: 'Data & Databases',
    worldStage: '2-3: Database Dungeon',
    description: 'Exploratory analysis, data preparation, modeling, and insight communication.',
  },
  {
    id: 'numpy',
    name: 'NumPy',
    category: 'Data & Databases',
    worldStage: '2-4: Machine Learning Mountain',
    description: 'Numerical computing and vectorized array operations for ML and computer vision.',
  },
  {
    id: 'pandas',
    name: 'Pandas',
    category: 'Data & Databases',
    worldStage: '2-4: Machine Learning Mountain',
    description: 'Structured tabular data manipulation, cleaning, and feature preparation.',
  },
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    category: 'AI & Machine Learning',
    worldStage: '2-4: Machine Learning Mountain',
    description: 'Supervised and unsupervised modeling workflows, evaluation, and iterative tuning.',
  },
  {
    id: 'scikit-learn',
    name: 'Scikit-learn',
    category: 'AI & Machine Learning',
    worldStage: '2-4: Machine Learning Mountain',
    description: 'Classical machine learning pipelines, preprocessing, and model evaluation.',
  },
  {
    id: 'deep-learning',
    name: 'Deep Learning',
    category: 'AI & Machine Learning',
    worldStage: '2-5: Deep Learning Temple',
    description: 'Neural network architectures and representation learning concepts.',
  },
  {
    id: 'tensorflow',
    name: 'TensorFlow',
    category: 'AI & Machine Learning',
    worldStage: '2-5: Deep Learning Temple',
    description: 'Deep learning framework for building and experimenting with neural models.',
  },
  {
    id: 'pytorch',
    name: 'PyTorch',
    category: 'AI & Machine Learning',
    worldStage: '2-5: Deep Learning Temple',
    description: 'Flexible tensor and neural network framework for ML research and prototyping.',
  },
  {
    id: 'opencv',
    name: 'OpenCV',
    category: 'Computer Vision',
    worldStage: '2-5: Deep Learning Temple',
    description: 'Real-time webcam capture, frame processing, and visual overlays.',
  },
  {
    id: 'mediapipe',
    name: 'MediaPipe',
    category: 'Computer Vision',
    worldStage: '2-5: Deep Learning Temple',
    description: 'Real-time hand detection and 21-point hand landmark tracking.',
  },
];
