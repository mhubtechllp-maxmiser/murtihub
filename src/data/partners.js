// Default partners & products for /partners, used until an admin saves the
// "Partners & Products" editor in the studio. Only verified facts go here:
// MakeOnward copy is from makeonward.com, Laxaya copy from laxaya.in.

export const partners = [
  {
    id: 'makeonward',
    name: 'MakeOnward',
    kind: 'Partner Studio',
    url: 'https://makeonward.com',
    logo: '/images/partners/makeonward-mark.png',
    domain: 'makeonward.com',
    tagline: 'A small studio that makes things on purpose.',
    description:
      'A boutique digital agency and creative technology studio helping ambitious founders, businesses and creators turn bold ideas into premium websites, apps and high-impact digital experiences.',
    location: 'Remote studio · Working with clients worldwide',
    capabilities: [
      'Website Development',
      'App Development',
      'Full-Stack Development',
      'CRM Solutions',
      'SEO · GEO · AEO',
      'Social Media & Ads',
      'Video Production',
    ],
  },
];

export const products = [
  {
    id: 'laxaya',
    name: 'Laxaya',
    status: 'live',
    statusLabel: 'Live',
    category: 'AI Learning Platform',
    logo: '/images/partners/laxaya-logo.png',
    accent: '#ff7a1a',
    url: 'https://laxaya.in',
    domain: 'laxaya.in',
    // copy below is taken from laxaya.in
    tagline: 'Master AI. Build what comes next.',
    description:
      'Industry-focused learning in AI and technology: practical programs, live mentorship, and real projects to turn your ideas into impact.',
    features: [
      { title: 'Live mentorship', text: 'Cohort sessions, real-time questions and code reviews with mentors.' },
      { title: 'AI tutor', text: 'An always-on tutor that knows your course.' },
      { title: 'Session recordings', text: 'Missed a class? Every session stays with your course.' },
      { title: 'Project-first', text: 'Every module turns into a working project you can show.' },
    ],
    topics: ['Machine Learning', 'LLMs', 'RAG', 'Python', 'PyTorch', 'MLOps', 'Computer Vision', 'Prompt Engineering'],
  },
  {
    id: 'ai-school',
    name: 'AI for Schools',
    status: 'building',
    statusLabel: 'Under development',
    category: 'Education',
    tagline: 'An AI product built for schools.',
    description: 'Our second product, designed for schools, is currently under development.',
    url: '',
  },
];
