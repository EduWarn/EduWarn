export type Program = {
  slug: string;
  title: string;
  type: 'Workshop' | 'Event' | 'Bootcamp' | 'Seminar';
  date: string;
  location: string;
  description: string;
  highlights: string[];
  image: string;
};

export const programs: Program[] = [
  {
    slug: 'concept-sprint',
    title: 'Concept Sprint',
    type: 'Bootcamp',
    date: 'Ongoing',
    location: 'Online & hybrid',
    description:
      'A short, high-impact learning cycle designed to strengthen conceptual understanding and build momentum before the next exam cycle.',
    highlights: ['Core concept review', 'Practice with feedback', 'Study direction mapping'],
    image: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'career-direction-lab',
    title: 'Career Direction Lab',
    type: 'Seminar',
    date: 'Monthly',
    location: 'Online',
    description:
      'A practical decision-making session for students and parents who want clarity about subjects, strengths, and future pathways.',
    highlights: ['Interest & strength mapping', 'Pathway conversations', 'Decision framework building'],
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'foundation-reset',
    title: 'Foundation Reset',
    type: 'Workshop',
    date: 'Quarterly',
    location: 'Hybrid',
    description:
      'A guided reset for students who need a calmer way to rebuild confidence, repair weak concepts, and prepare with better structure.',
    highlights: ['Weak-area diagnosis', 'Revision planning', 'Confidence rebuilding'],
    image: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    slug: 'strategy-session',
    title: 'Student Strategy Session',
    type: 'Event',
    date: 'By request',
    location: 'Online',
    description:
      'A personalized roadmap conversation for students who want to align studies, exam prep, and future goals with their actual realities.',
    highlights: ['Roadmap planning', 'Academic focus review', 'Goal alignment'],
    image: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1200&q=80',
  },
];
