import type { PersonalProfile } from './types';

/**
 * Single source of truth for Dharani Nivash's personal information and verified links.
 */
export const PERSONAL_PROFILE: PersonalProfile = {
  fullName: 'Dharani Nivash',
  gameTitle: 'THE DEVELOPER ADVENTURE',
  subtitle: 'Every Developer Has a Story.',
  roles: ['AI & Data Science Engineer', 'AI/ML Enthusiast', 'Software Developer'],
  headline: 'AI & Data Science Engineer | AI/ML Enthusiast | Software Developer',
  summary:
    'Final-year B.Tech student in Artificial Intelligence and Data Science at Saveetha School of Engineering (SIMATS), Chennai (CGPA: 8.53/10), with hands-on experience in machine learning, Python development, and full-stack application development. Research contributor with an IEEE publication, Oracle certifications in Java SE 11 and Database SQL, and practical internship experience in AI-driven application workflows.',
  location: 'Chennai, India',
  careerInterests: [
    'Artificial Intelligence & Machine Learning',
    'Data Science & Analytics',
    'Computer Vision & Human-Computer Interaction',
    'Full-Stack & Desktop Software Engineering',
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
