import { getAssetUrl } from "../config/supabase";

export const projectImages = {
  // Project 1 - Att (Mapped to ID 1)
  att1: getAssetUrl("att4.png"),
  att1_2: getAssetUrl("att2.png"),
  att1_3: getAssetUrl("att3.png"),
  att1_4: getAssetUrl("att1.png"),

  // Project 2 - BS (Mapped to ID 2)
  bs: getAssetUrl("bs1.png"),
  bs_2: getAssetUrl("bs2.png"),
  bs_3: getAssetUrl("bs3.png"),
  bs_4: getAssetUrl("bs4.png"),

  // Project 3 - Learn (Mapped to ID 3)
  learn_1: getAssetUrl("l1.png"),
  learn_2: getAssetUrl("l2.png"),
  learn_3: getAssetUrl("l3.png"),
  learn_4: getAssetUrl("l4.png"),

  // Project 4 - Dot (Mapped to ID 4)
  dot: getAssetUrl("dot.png"),
  dot1: getAssetUrl("dot2.png"),
  dot2: getAssetUrl("dot3.png"),
  dot3: getAssetUrl("dot4.png"),

  // Project 5 - LA (Mapped to ID 5)
  la: getAssetUrl("la.png"),
  la_1: getAssetUrl("la2.png"),
  la_2: getAssetUrl("la3.png"),
  la_3: getAssetUrl("la4.png"),

  // Project 6 - E (Mapped to ID 6)
  e1: getAssetUrl("e1.png"),
  e2: getAssetUrl("e2.png"),
  e3: getAssetUrl("e3.png"),
  e4: getAssetUrl("e4.png"),

  // Project 7 - B (Mapped to ID 7)
  b1: getAssetUrl("b1.png"),
  b2: getAssetUrl("b2.png"),
  b3: getAssetUrl("b3.png"),
  b4: getAssetUrl("b4.png"),

  // Project 8 - P (Mapped to ID 8)
  p1: getAssetUrl("p1.png"),
  p2: getAssetUrl("p2.png"),
  p3: getAssetUrl("p3.png"),
  p4: getAssetUrl("p4.png"),

  // Project 9 - BA (Mapped to ID 9)
  ba1: getAssetUrl("ba1.png"),
  ba2: getAssetUrl("ba2.png"),
  ba3: getAssetUrl("ba3.png"),
  ba4: getAssetUrl("ba4.png"),

  // Project 10 - BL (Mapped to ID 10)
  bl1: getAssetUrl("bl1.png"),
  bl2: getAssetUrl("bl2.png"),
  bl3: getAssetUrl("bl3.png"),
  bl4: getAssetUrl("bl4.png"),
};

export const otherAssets = {
  profileImage: getAssetUrl("priyan_profile.jpeg"),
  cv: getAssetUrl("cv.pdf"),
  aboutGif: getAssetUrl("about2.svg"),
  nextui: getAssetUrl("nextui.png"),
  mern: getAssetUrl("mern.png"),
  react: getAssetUrl("react.svg"),
  vite: getAssetUrl("vite.svg"),
  supabase: getAssetUrl("sup.png"),
  mudblazor: getAssetUrl("mud.png"),
};

// ==========================================
// 2. IMAGE ARRAYS FOR HOLOGRAPHIC CAROUSEL
// ==========================================

export const projectImageArrays = {
  2: [projectImages.att1, projectImages.att1_2, projectImages.att1_3, projectImages.att1_4],
  3: [projectImages.bs, projectImages.bs_2, projectImages.bs_3, projectImages.bs_4],
  4: [projectImages.learn_1, projectImages.learn_2, projectImages.learn_3, projectImages.learn_4],
  5: [projectImages.dot, projectImages.dot1, projectImages.dot2, projectImages.dot3],
  6: [projectImages.la, projectImages.la_1, projectImages.la_2, projectImages.la_3],
  7: [projectImages.e1, projectImages.e2, projectImages.e3, projectImages.e4],
  8: [projectImages.b1, projectImages.b2, projectImages.b3, projectImages.b4],
  9: [projectImages.p1, projectImages.p2, projectImages.p3, projectImages.p4],
  1: [projectImages.ba1, projectImages.ba2, projectImages.ba3, projectImages.ba4],
  10: [projectImages.bl1, projectImages.bl2, projectImages.bl3, projectImages.bl4],
};

// ==========================================
// 3. UNIVERSE SECTORS
// ==========================================

export const SECTORS = {
  FULLSTACK: { id: 'fullstack', name: 'Fullstack Nebula', color: 'from-blue-600 to-cyan-400', glow: 'rgba(59, 130, 246, 0.4)' },
  FRONTEND: { id: 'frontend', name: 'Frontend Constellation', color: 'from-amber-500 to-orange-600', glow: 'rgba(245, 158, 11, 0.4)' },
  BACKEND: { id: 'backend', name: 'Backend Matrix', color: 'from-emerald-600 to-teal-400', glow: 'rgba(16, 185, 129, 0.4)' },
  ENTERPRISE: { id: 'enterprise', name: 'Enterprise Core', color: 'from-purple-600 to-pink-500', glow: 'rgba(147, 51, 234, 0.4)' }
};

// ==========================================
// 4. MAIN PROJECT DATA (ORBITAL MECHANICS)
// ==========================================

export const projectsData = [
  {
    id: 1, sector: 'enterprise', title: 'SmartBill Desktop',
    tagline: 'Offline-first robust billing and inventory management.',
    description: 'SmartBill Desktop is a full-featured billing and inventory management application built with Electron, React, Node.js, and MongoDB. It offers robust features like bill generation, QR code sticker printing, real-time dashboards, and product management.',
    tech: ['ReactJS', 'Node.js', 'Electron.js', 'MongoDB', 'Tailwind CSS'],
    features: ['Offline-first sync', 'QR code printing protocol', 'Real-time metrics'],
    challenges: 'Ensuring seamless local database sync with cloud backups during offline drops.',
    solutions: 'Implemented an isolated local MongoDB instance with background sync queueing.',
    githubUrl: 'https://github.com/Priyadarshan-B/HunnyBunny',
    orbitRadius: '250px', speed: 30
  },
  {
    id: 10, sector: 'enterprise', title: 'Blog Web App',
    tagline: 'Dynamic content loading with .NET 8 architecture.',
    description: 'A modern blog platform built using Blazor and MudBlazor that supports user authentication, post creation, and interactive reading. It features a responsive UI, chatbot integration, and clean component-based architecture.',
    tech: ['Blazor', 'MudBlazor', '.NET 8', 'C#', 'Entity Framework'],
    features: ['Chatbot integration', 'Component-based routing', 'Real-time interaction'],
    challenges: 'Handling heavy DOM updates during live chatbot interactions.',
    solutions: 'Leveraged Blazor Server optimized SignalR connections for instant state updates.',
    githubUrl: 'https://github.com/Priyadarshan-B/Blog_Frontend',
    orbitRadius: '280px', speed: 35
  },
  {
    id: 2, sector: 'fullstack', title: 'Attendance Portal',
    tagline: 'Real-time student tracking metrics.',
    description: 'A web application for tracking student attendance using ReactJS, Node.js, and MySQL. It allows faculty to mark attendance and students to view their attendance records securely.',
    tech: ['ReactJS', 'Node JS', 'MySQL', 'Express', 'MUI'],
    features: ['Role-based access control', 'Automated reporting', 'Secure faculty auth'],
    challenges: 'High concurrent database writes at the end of class hours.',
    solutions: 'Implemented connection pooling and batched inserts in MySQL.',
    liveLink: 'https://learnathon.bitsathy.ac.in/attendance',
    githubUrl: 'https://github.com/Priyadarshan-B/Attendance',
    orbitRadius: '320px', speed: 45
  },
  {
    id: 3, sector: 'fullstack', title: 'Inventory Management',
    tagline: 'Retail environment stock synchronization.',
    description: 'A platform for managing inventory in a retail environment, built using ReactJS, Node.js, and MySQL. It includes features for tracking stock levels, adding products, and managing orders.',
    tech: ['ReactJS', 'Node JS', 'MySQL', 'Express', 'Tailwind CSS'],
    features: ['Low-stock alerts', 'Order tracking pipeline', 'Supplier management'],
    challenges: 'Complex relational queries slowing down the main dashboard.',
    solutions: 'Created optimized SQL views and added caching for frequent inventory checks.',
    liveLink: 'https://app.bestshopsathy.in',
    githubUrl: 'https://github.com/Priyadarshan-B/bestshop_update',
    orbitRadius: '350px', speed: 40
  },
  {
    id: 4, sector: 'backend', title: 'E-Learning Platform',
    tagline: 'Interactive course and performance tracking.',
    description: 'An online platform for e-learning with course management, quizzes, and student tracking features. It allows students to enroll in courses and complete quizzes, with performance tracking.',
    tech: ['ReactJS', 'Node JS', 'MySQL', 'Express', 'Tailwind CSS'],
    features: ['Dynamic quiz generation', 'Progress saving', 'Video content delivery'],
    challenges: 'Storing and evaluating complex quiz states securely.',
    solutions: 'Utilized signed JWTs for session state and encrypted payload submissions.',
    liveLink: 'https://techlehren-frontend.onrender.com',
    githubUrl: 'https://github.com/Priyadarshan-B/TechLehren',
    orbitRadius: '400px', speed: 50
  },
  {
    id: 5, sector: 'backend', title: 'Travel Dot',
    tagline: 'Destination routing and flight aggregations.',
    description: 'A travel booking platform that allows users to search for destinations, book flights, and hotels. Built with ReactJS and Node.js for an intuitive user experience and smooth interaction.',
    tech: ['ReactJS', 'Node JS', 'MongoDB', 'Express', 'SASS'],
    features: ['Search aggregation', 'Booking state machines', 'Dynamic pricing UI'],
    challenges: 'Handling multi-step booking transactions without data loss.',
    solutions: 'Implemented a 2-phase commit pattern in MongoDB to ensure booking integrity.',
    githubUrl: 'https://github.com/Priyadarshan-B/Travel_Dot',
    orbitRadius: '420px', speed: 55
  },
  {
    id: 6, sector: 'frontend', title: 'Legal Aid Clinic',
    tagline: 'Collaboration portal for SOEL.',
    description: 'A Legal Aid Clinic portal for SOEL, built with React and Tailwind CSS, offering a modern, user-friendly platform for managing cases and facilitating collaboration between students, faculty, and clients.',
    tech: ['ReactJS', 'Tailwind CSS'],
    features: ['Case management UI', 'Secure document upload styling', 'Responsive tables'],
    challenges: 'Making complex legal tables readable on mobile devices.',
    solutions: 'Designed a custom card-based responsive fallback for data grids.',
    liveLink: 'https://lacsoel.netlify.app/',
    githubUrl: 'https://github.com/Priyadarshan-B/leagalAid',
    orbitRadius: '480px', speed: 65
  },
  {
    id: 7, sector: 'frontend', title: 'EDFN Technologies',
    tagline: 'SEO-optimized corporate landing presence.',
    description: 'EDFN Technologies is a PCB manufacturing company, and its landing page is built using React with a focus on SEO optimization. The page highlights the company\'s expertise in PCB design.',
    tech: ['ReactJS', 'Tailwind CSS'],
    features: ['High-performance animations', 'SEO Meta management', 'Lead generation forms'],
    challenges: 'Achieving a 90+ Lighthouse score with heavy assets.',
    solutions: 'Implemented lazy loading and modern WebP image compressions.',
    liveLink: 'https://www.edfntechnologies.com',
    githubUrl: 'https://github.com/Priyadarshan-B/EDFN',
    orbitRadius: '500px', speed: 60
  },
  {
    id: 8, sector: 'fullstack', title: 'Bill Track',
    tagline: 'Streamlined financial tracking and OAuth.',
    description: 'BillTract is a streamlined billing management platform built with React, Node.js, and NextUI. It simplifies the process of creating, approving, and rejecting bills while ensuring secure authentication through OAuth integration.',
    tech: ['ReactJS', 'Node JS', 'Express', 'NextUI', 'OAuth'],
    features: ['Approval workflows', 'OAuth 2.0 Auth', 'Financial dashboard'],
    challenges: 'Managing multi-tier authorization levels securely.',
    solutions: 'Created a custom middleware stack validating JWT roles at every API endpoint.',
    githubUrl: 'https://github.com/Priyadarshan-B/Mark_Entry',
    orbitRadius: '540px', speed: 70
  },
  {
    id: 9, sector: 'frontend', title: 'Personal Website',
    tagline: 'Dynamic portfolio architecture.',
    description: 'My Portfolio is a dynamic and visually engaging personal website showcasing my expertise as a web developer. Built with React and Tailwind CSS, it features light and dark mode, a sleek UI, and smooth animations.',
    tech: ['ReactJS', 'Tailwind CSS', 'Framer Motion'],
    features: ['Dark mode toggle', 'Scroll-triggered reveals', 'Masonry grid'],
    challenges: 'Creating fluid transitions without dropping frame rates.',
    solutions: 'Utilized CSS hardware acceleration and optimized React repaints.',
    liveLink: 'https://priyan.vercel.app',
    githubUrl: 'https://github.com/Priyadarshan-B/Portfolio',
    orbitRadius: '580px', speed: 75
  }
];