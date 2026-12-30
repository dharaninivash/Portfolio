import type { PersonalProfile } from './types';

/**
 * Single source of truth for Dharani Nivash's personal information and verified links.
 */
export const PERSONAL_PROFILE: PersonalProfile = {
  fullName: 'Dharani Nivash A',
  gameTitle: 'THE DEVELOPER ADVENTURE',
  subtitle: 'Every Developer Has a Story.',
  roles: ['AI & Data Science Developer', 'AI/ML Enthusiast', 'Software Developer'],
  headline: 'AI & Data Science Developer | AI/ML Enthusiast | Software Developer',
  summary:
    'AI & Data Science Developer and final-year B.Tech student in Artificial Intelligence and Data Science at Saveetha School of Engineering (SIMATS), Chennai (CGPA: 8.53/10). Focused on Artificial Intelligence, Machine Learning, Data Science, Software Development, and Research and Innovation, with hands-on experience in Python, computer vision, and full-stack application development. Published IEEE researcher, Oracle-certified in Java SE 11 and Database SQL, and experienced in building AI-driven application workflows.',
  location: 'Chennai, India',
  careerInterests: [
    'Artificial Intelligence & Machine Learning',
    'Data Science & Analytics',
    'Software Development & Engineering',
    'Research and Innovation in Computer Vision',
  ],
  storyIntro: [
    'In a peaceful digital kingdom, knowledge, intelligence, and creativity once thrived in harmony.',
    'One day, the ancient Digital Core shattered into seven fragments, dimming the kingdom.',
    'Inside a forgotten village, a young developer discovers an old computer pulsing with a mysterious portal.',
    'Restore all seven worlds to uncover the developer journey behind the kingdom.',
  ],
  endingMessage: [
    'Every Developer Has a Story.',
    'Thank You for Exploring Mine.',
  ],
  links: {
    github: 'https://github.com/dharaninivash',
    linkedin: 'https://www.linkedin.com/in/dharani-nivash-95391816a/',
    ieee: 'https://ieeexplore.ieee.org/document/10987288',
    // TODO: Add your verified public Instagram URL here (e.g. 'https://www.instagram.com/yourhandle/')
    // and in index.html's JSON-LD "sameAs" array. Keep null until verified.
    instagram: null,
    // TODO: Add your verified public X (Twitter) URL here (e.g. 'https://x.com/yourhandle')
    // and in index.html's JSON-LD "sameAs" array & twitter:site meta tag. Keep null until verified.
    twitter: null,
    email: 'dharaninivasha@gmail.com',
    resumePdf: '/assets/resume/dharani-nivash-resume.pdf',
  },
};

export const IEEE_PUBLICATION = {
  title:
    'Identification of Cyber Bullying Using XGBoost Compared to Random Forest Classifier to Improve Accuracy',
  publisher: 'IEEE Xplore',
  url: 'https://ieeexplore.ieee.org/document/10987288',
};
