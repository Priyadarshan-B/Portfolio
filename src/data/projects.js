// Single source of truth for portfolio + 3D universe.
// images are file names inside the storage bucket (see lib/assets.js).
export const sectors = {
  fullstack: { label: 'Full-Stack', color: '#4f8cff', shade: 'var(--sec-fullstack)' },
  frontend: { label: 'Frontend', color: '#f59e0b', shade: 'var(--sec-frontend)' },
  backend: { label: 'Backend', color: '#10b981', shade: 'var(--sec-backend)' },
  enterprise: { label: 'Enterprise', color: '#a78bfa', shade: 'var(--sec-enterprise)' },
}

export const projects = [
  {
    "id": 1,
    "sector": "enterprise",
    "title": "SmartBill Desktop",
    "tagline": "Offline-first robust billing and inventory management.",
    "description": "SmartBill Desktop is a full-featured billing and inventory management application built with Electron, React, Node.js, and MongoDB. It offers robust features like bill generation, QR code sticker printing, real-time dashboards, and product management.",
    "tech": [
      "ReactJS",
      "Node.js",
      "Electron.js",
      "MongoDB",
      "Tailwind CSS"
    ],
    "features": [
      "Offline-first sync",
      "QR code printing protocol",
      "Real-time metrics"
    ],
    "challenges": "Ensuring seamless local database sync with cloud backups during offline drops.",
    "solutions": "Implemented an isolated local MongoDB instance with background sync queueing.",
    "live": null,
    "github": "https://github.com/Priyadarshan-B/HunnyBunny",
    "images": [
      "ba1.png",
      "ba2.png",
      "ba3.png",
      "ba4.png"
    ],
    "role": "Full-Stack Developer",
    "featured": true
  },
  {
    "id": 10,
    "sector": "enterprise",
    "title": "Blog Web App",
    "tagline": "Dynamic content loading with .NET 8 architecture.",
    "description": "A modern blog platform built using Blazor and MudBlazor that supports user authentication, post creation, and interactive reading. It features a responsive UI, chatbot integration, and clean component-based architecture.",
    "tech": [
      "Blazor",
      "MudBlazor",
      ".NET 8",
      "C#",
      "Entity Framework"
    ],
    "features": [
      "Chatbot integration",
      "Component-based routing",
      "Real-time interaction"
    ],
    "challenges": "Handling heavy DOM updates during live chatbot interactions.",
    "solutions": "Leveraged Blazor Server optimized SignalR connections for instant state updates.",
    "live": null,
    "github": "https://github.com/Priyadarshan-B/Blog_Frontend",
    "images": [
      "bl1.png",
      "bl2.png",
      "bl3.png",
      "bl4.png"
    ],
    "role": "Full-Stack Developer",
    "featured": true
  },
  {
    "id": 2,
    "sector": "fullstack",
    "title": "Attendance Portal",
    "tagline": "Real-time student tracking metrics.",
    "description": "A web application for tracking student attendance using ReactJS, Node.js, and MySQL. It allows faculty to mark attendance and students to view their attendance records securely.",
    "tech": [
      "ReactJS",
      "Node JS",
      "MySQL",
      "Express",
      "MUI"
    ],
    "features": [
      "Role-based access control",
      "Automated reporting",
      "Secure faculty auth"
    ],
    "challenges": "High concurrent database writes at the end of class hours.",
    "solutions": "Implemented connection pooling and batched inserts in MySQL.",
    "live": "https://learnathon.bitsathy.ac.in/attendance",
    "github": "https://github.com/Priyadarshan-B/Attendance",
    "images": [
      "att4.png",
      "att2.png",
      "att3.png",
      "att1.png"
    ],
    "role": "Frontend + Backend",
    "featured": true
  },
  {
    "id": 3,
    "sector": "fullstack",
    "title": "Inventory Management",
    "tagline": "Retail environment stock synchronization.",
    "description": "A platform for managing inventory in a retail environment, built using ReactJS, Node.js, and MySQL. It includes features for tracking stock levels, adding products, and managing orders.",
    "tech": [
      "ReactJS",
      "Node JS",
      "MySQL",
      "Express",
      "Tailwind CSS"
    ],
    "features": [
      "Low-stock alerts",
      "Order tracking pipeline",
      "Supplier management"
    ],
    "challenges": "Complex relational queries slowing down the main dashboard.",
    "solutions": "Created optimized SQL views and added caching for frequent inventory checks.",
    "live": "https://app.bestshopsathy.in",
    "github": "https://github.com/Priyadarshan-B/bestshop_update",
    "images": [
      "bs1.png",
      "bs2.png",
      "bs3.png",
      "bs4.png"
    ],
    "role": "Frontend + Backend",
    "featured": true
  },
  {
    "id": 4,
    "sector": "backend",
    "title": "E-Learning Platform",
    "tagline": "Interactive course and performance tracking.",
    "description": "An online platform for e-learning with course management, quizzes, and student tracking features. It allows students to enroll in courses and complete quizzes, with performance tracking.",
    "tech": [
      "ReactJS",
      "Node JS",
      "MySQL",
      "Express",
      "Tailwind CSS"
    ],
    "features": [
      "Dynamic quiz generation",
      "Progress saving",
      "Video content delivery"
    ],
    "challenges": "Storing and evaluating complex quiz states securely.",
    "solutions": "Utilized signed JWTs for session state and encrypted payload submissions.",
    "live": "https://techlehren-frontend.onrender.com",
    "github": "https://github.com/Priyadarshan-B/TechLehren",
    "images": [
      "l1.png",
      "l2.png",
      "l3.png",
      "l4.png"
    ],
    "role": "Backend",
    "featured": false
  },
  {
    "id": 5,
    "sector": "backend",
    "title": "Travel Dot",
    "tagline": "Destination routing and flight aggregations.",
    "description": "A travel booking platform that allows users to search for destinations, book flights, and hotels. Built with ReactJS and Node.js for an intuitive user experience and smooth interaction.",
    "tech": [
      "ReactJS",
      "Node JS",
      "MongoDB",
      "Express",
      "SASS"
    ],
    "features": [
      "Search aggregation",
      "Booking state machines",
      "Dynamic pricing UI"
    ],
    "challenges": "Handling multi-step booking transactions without data loss.",
    "solutions": "Implemented a 2-phase commit pattern in MongoDB to ensure booking integrity.",
    "live": null,
    "github": "https://github.com/Priyadarshan-B/Travel_Dot",
    "images": [
      "dot.png",
      "dot2.png",
      "dot3.png",
      "dot4.png"
    ],
    "role": "Backend",
    "featured": false
  },
  {
    "id": 6,
    "sector": "frontend",
    "title": "Legal Aid Clinic",
    "tagline": "Collaboration portal for SOEL.",
    "description": "A Legal Aid Clinic portal for SOEL, built with React and Tailwind CSS, offering a modern, user-friendly platform for managing cases and facilitating collaboration between students, faculty, and clients.",
    "tech": [
      "ReactJS",
      "Tailwind CSS"
    ],
    "features": [
      "Case management UI",
      "Secure document upload styling",
      "Responsive tables"
    ],
    "challenges": "Making complex legal tables readable on mobile devices.",
    "solutions": "Designed a custom card-based responsive fallback for data grids.",
    "live": "https://lacsoel.netlify.app/",
    "github": "https://github.com/Priyadarshan-B/leagalAid",
    "images": [
      "la.png",
      "la2.png",
      "la3.png",
      "la4.png"
    ],
    "role": "Frontend",
    "featured": false
  },
  {
    "id": 7,
    "sector": "frontend",
    "title": "EDFN Technologies",
    "tagline": "SEO-optimized corporate landing presence.",
    "description": "EDFN Technologies is a PCB manufacturing company, and its landing page is built using React with a focus on SEO optimization. The page highlights the company's expertise in PCB design.",
    "tech": [
      "ReactJS",
      "Tailwind CSS"
    ],
    "features": [
      "High-performance animations",
      "SEO Meta management",
      "Lead generation forms"
    ],
    "challenges": "Achieving a 90+ Lighthouse score with heavy assets.",
    "solutions": "Implemented lazy loading and modern WebP image compressions.",
    "live": "https://www.edfntechnologies.com",
    "github": "https://github.com/Priyadarshan-B/EDFN",
    "images": [
      "e1.png",
      "e2.png",
      "e3.png",
      "e4.png"
    ],
    "role": "Frontend",
    "featured": false
  },
  {
    "id": 8,
    "sector": "fullstack",
    "title": "Bill Track",
    "tagline": "Streamlined financial tracking and OAuth.",
    "description": "BillTract is a streamlined billing management platform built with React, Node.js, and NextUI. It simplifies the process of creating, approving, and rejecting bills while ensuring secure authentication through OAuth integration.",
    "tech": [
      "ReactJS",
      "Node JS",
      "Express",
      "NextUI",
      "OAuth"
    ],
    "features": [
      "Approval workflows",
      "OAuth 2.0 Auth",
      "Financial dashboard"
    ],
    "challenges": "Managing multi-tier authorization levels securely.",
    "solutions": "Created a custom middleware stack validating JWT roles at every API endpoint.",
    "live": null,
    "github": "https://github.com/Priyadarshan-B/Mark_Entry",
    "images": [
      "b1.png",
      "b2.png",
      "b3.png",
      "b4.png"
    ],
    "role": "Frontend + Backend",
    "featured": false
  },
  {
    "id": 9,
    "sector": "frontend",
    "title": "Personal Website",
    "tagline": "Dynamic portfolio architecture.",
    "description": "My Portfolio is a dynamic and visually engaging personal website showcasing my expertise as a web developer. Built with React and Tailwind CSS, it features light and dark mode, a sleek UI, and smooth animations.",
    "tech": [
      "ReactJS",
      "Tailwind CSS",
      "Framer Motion"
    ],
    "features": [
      "Dark mode toggle",
      "Scroll-triggered reveals",
      "Masonry grid"
    ],
    "challenges": "Creating fluid transitions without dropping frame rates.",
    "solutions": "Utilized CSS hardware acceleration and optimized React repaints.",
    "live": "https://priyan.vercel.app",
    "github": "https://github.com/Priyadarshan-B/Portfolio",
    "images": [
      "p1.png",
      "p2.png",
      "p3.png",
      "p4.png"
    ],
    "role": "Frontend",
    "featured": false
  }
]
