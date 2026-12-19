// Single source of truth for Tanish Dewase's Personal Developer Portfolio.
// Strictly derived from verified resume details — no fabricated metrics, links, or proficiency percentages.

export const PROFILE = {
  name: 'Tanish Dewase',
  shortTitle: 'Software Engineer',
  headline: 'Building Scalable Software. Engineering Better Systems.',
  professionalTitle: 'Backend-Focused Full-Stack Developer | Cloud & DevOps Enthusiast',
  supportingText:
    'Backend-focused Full-Stack Developer passionate about scalable applications, cloud infrastructure, and modern software engineering.',
  location: 'Nagpur, Maharashtra, India',
  shortLocation: 'Nagpur, India',
  availability: 'Available for Software Engineering & Internship Opportunities',
  intro: [
    'I am a Computer Science Engineering undergraduate passionate about building scalable backend systems, production-ready applications, and cloud-native solutions.',
    'I have hands-on experience with Python, Django, React.js, Java, Spring Boot, REST APIs, databases, Docker, Kubernetes, AWS, and CI/CD.',
    'I enjoy solving engineering problems, designing reliable systems, and exploring emerging technologies such as RAG, vector search, GenAI, AI agents, and MCP.',
  ],
  contact: {
    email: 'tanishdewase222@gmail.com',
    github: 'https://github.com/thetanish1',
    linkedin: 'https://linkedin.com/in/tanish-d-792012255',
  },
};

export const ABOUT_PILLARS = [
  {
    id: 'backend',
    eyebrow: '01 / Architecture',
    title: 'Backend & API Engineering',
    description:
      'Designing clean REST APIs, authentication pipelines, and reliable data layers using Java, Spring Boot, Python, Django, and Node.js.',
  },
  {
    id: 'fullstack',
    eyebrow: '02 / Product',
    title: 'Full-Stack Applications',
    description:
      'Shipping end-to-end web experiences from React.js interfaces and client caching down to normalized SQL and NoSQL persistence.',
  },
  {
    id: 'cloud',
    eyebrow: '03 / Infrastructure',
    title: 'Cloud & DevOps Delivery',
    description:
      'Containerizing workloads with Docker, orchestrating with Kubernetes, provisioning on AWS, and automating CI/CD workflows.',
  },
  {
    id: 'ai',
    eyebrow: '04 / Applied AI',
    title: 'GenAI, RAG & Agents',
    description:
      'Building Retrieval-Augmented Generation pipelines with vector search, embeddings, LLM orchestration, AI agents, and MCP.',
  },
];

export const SKILL_CATEGORIES = [
  {
    id: 'programming',
    title: 'Programming & Frameworks',
    subtitle: 'Core languages and web frameworks used to build reliable applications.',
    accent: 'blue',
    items: ['Python', 'Java', 'JavaScript', 'React.js', 'Django', 'Spring Boot'],
  },
  {
    id: 'cloud-devops',
    title: 'Cloud & DevOps',
    subtitle: 'Containerization, infrastructure automation, and continuous delivery.',
    accent: 'cyan',
    items: ['AWS', 'Docker', 'Kubernetes', 'Jenkins', 'GitHub', 'GitLab', 'Terraform', 'Ansible', 'CI/CD'],
  },
  {
    id: 'databases',
    title: 'Databases',
    subtitle: 'Relational, document, and in-memory caching storage systems.',
    accent: 'indigo',
    items: ['MySQL', 'MongoDB', 'Redis'],
  },
  {
    id: 'concepts',
    title: 'Engineering Concepts',
    subtitle: 'Foundational architecture patterns for distributed, maintainable software.',
    accent: 'emerald',
    items: [
      'REST APIs',
      'Microservices',
      'Distributed Systems',
      'System Design',
      'Authentication',
      'Kafka',
      'Networking',
    ],
  },
];

export const PROJECTS = [
  {
    id: 'httptechnex',
    badge: 'Flagship Platform',
    title: 'HttpTechNex — AI-Powered Technical Learning & Student OS',
    tagline: 'Production-ready MERN platform with semantic RAG search, AI modules, and caching.',
    description:
      'A full-stack engineering learning hub and Student OS combining structured technical curricula, interactive coding workflows, and RAG-powered semantic search across notes, PDFs, and syllabus content.',
    techStack: [
      'React.js',
      'Node.js',
      'Express.js',
      'MongoDB',
      'Redis',
      'Tailwind CSS',
      'JWT',
      'RAG',
      'Vector Search',
      'LLM APIs',
      'Docker',
    ],
    highlights: [
      'Built a production-ready MERN platform.',
      'Integrated 8+ AI modules.',
      'Developed 20+ REST APIs.',
      'Integrated 10+ third-party services.',
      'Developed RAG-based semantic search using embeddings and vector search for PDFs, notes, syllabus, and technical content.',
      'Improved performance using lazy loading, route splitting, caching, and SEO optimizations.',
    ],
    links: {
      live: 'https://httptechnex.vercel.app/',
      github: 'https://github.com/Blog-Webs/blog-website',
    },
  },
  {
    id: 'fullstack-blog',
    badge: 'Cloud-Native Web App',
    title: 'Full-Stack Blog Platform',
    tagline: 'Containerized Django REST & React platform deployed with automated CI/CD on AWS EC2.',
    description:
      'A full-stack publishing platform built on Django REST Framework and modular React frontend views, containerized for Kubernetes and automated through CI/CD pipelines.',
    techStack: ['Django', 'React.js', 'JavaScript', 'Docker', 'Kubernetes', 'AWS EC2', 'CI/CD'],
    highlights: [
      'Developed 15+ REST APIs using Django REST Framework.',
      'Implemented CRUD, authentication, search, comments, and newsletter functionality.',
      'Developed 5+ frontend modules using React.',
      'Automated build, testing, and deployment using CI/CD.',
      'Deployed services on AWS EC2.',
    ],
    links: {},
  },
];

export const EXPERIENCES = [
  {
    id: 'internvision',
    role: 'Java Developer Intern',
    company: 'InternVision Technologies Pvt. Ltd.',
    period: 'June 2026 – July 2026',
    focus: 'Java · Spring Boot · MySQL · JWT',
    points: [
      'Developed and integrated 10+ REST APIs using Java and Spring Boot.',
      'Implemented CRUD operations, JWT authentication, and MySQL integration.',
      'Optimized API response handling and database queries, improving performance by approximately 20%.',
      'Debugged and tested 15+ endpoints using Postman.',
    ],
  },
  {
    id: 'uef-edutech',
    role: 'Android Developer Intern',
    company: 'UEF Edutech Pvt. Ltd.',
    period: 'June 2024 – July 2024',
    focus: 'Android Studio · Java · XML UI',
    points: [
      'Built and managed mobile applications using Android Studio and Java.',
      'Developed 2+ Android application modules with XML-based UI and Java logic.',
      'Worked on activity and navigation components.',
    ],
  },
  {
    id: 'mountreach',
    role: 'Python Developer Intern',
    company: 'Mountreach Solution Pvt. Ltd.',
    period: 'June 2023 – July 2023',
    focus: 'Python · Data Structures · Tkinter',
    points: [
      'Strengthened Python programming and Data Structures knowledge.',
      'Developed GUI applications using Tkinter.',
      'Improved debugging and problem-solving skills.',
    ],
  },
];

export const EDUCATION = [
  {
    id: 'btech',
    degree: 'B.Tech — Computer Science Engineering',
    institution: 'St. Vincent Pallotti College of Engineering & Technology, Nagpur',
    period: 'September 2024 – June 2027',
    type: 'Undergraduate Degree',
  },
  {
    id: 'diploma',
    degree: 'Diploma — Computer Science Engineering',
    institution: 'Government Polytechnic Arvi, Wardha',
    period: 'July 2021 – June 2024',
    type: 'Technical Diploma',
  },
];

export const CERTIFICATIONS = [
  {
    id: 'simplilearn',
    title: 'Cloud Computing Certification',
    issuer: 'Simplilearn',
  },
  {
    id: 'minskole',
    title: 'Data Analytics & Full Stack Development',
    issuer: 'MinSkole',
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'leetcode',
    metric: '22 Problems',
    label: 'LeetCode Problem Solving',
    detail: '19 Easy · 3 Medium',
  },
  {
    id: 'fullstack-apps',
    metric: '2+ Apps',
    label: 'Full-Stack Applications',
    detail: 'Built and deployed end-to-end',
  },
  {
    id: 'rest-apis',
    metric: '35+ APIs',
    label: 'REST APIs Engineered',
    detail: 'Across academic and personal projects',
  },
];

export const NAV_SECTIONS = [
  { id: 'hero', label: 'Overview' },
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Credentials' },
  { id: 'contact', label: 'Contact' },
];
