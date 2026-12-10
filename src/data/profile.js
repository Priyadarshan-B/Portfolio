export const profile = {
  name: 'Priyadarshan',
  handle: 'Priyan',
  roles: ['Full-Stack Developer', 'Data Analyst', 'DevOps Enthusiast', 'Freelancer', 'UI Craftsman'],
  headline: 'I build fast, scalable and beautiful web products.',
  summary:
    'MERN-stack developer and data analyst who turns ideas — and raw data — into polished, production-ready products: pixel-perfect interfaces, reliable APIs, clear dashboards and smooth deployments.',
  email: 'bpriyan18082004@gmail.com',
  phone: '+91 9789762908',
  location: 'Tirupur, Tamil Nadu, India',
  socials: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/Priyadarshan-B/' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/priyan1808' },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/_priyan_2004?igsh=N3V6anY5NjRsazAz' },
    { id: 'leetcode', label: 'LeetCode', href: 'https://leetcode.com/u/priyan18824/' },
  ],
}

export const about = [
  { title: 'Who I am', text: "A passionate developer with a keen interest in building innovative solutions. I thrive on learning and exploring new technologies." },
  { title: 'What I do', text: 'Front-end and back-end development, seamless user experiences, and application performance optimisation.' },
  { title: 'Data side', text: 'Cleaning, exploring and visualising data with SQL and Python — turning numbers into dashboards and decisions.' },
  { title: 'Outside work', text: 'Reading, exploring new tools, and taking part in tech communities to share knowledge.' },
]

export const services = [
  { icon: 'layout', title: 'Frontend Engineering', text: 'Responsive, accessible interfaces in React & Tailwind with production-grade motion.' },
  { icon: 'server', title: 'Backend & APIs', text: 'Secure, scalable REST services with Node.js, Express, MySQL, MongoDB and .NET.' },
  { icon: 'cloud', title: 'DevOps & Deployment', text: 'Dockerised builds, Nginx, CI-friendly pipelines and hosting on Vercel / Netlify.' },
  { icon: 'chart', title: 'Data Analytics & BI', text: 'SQL reporting, Python (Pandas / NumPy) analysis and interactive KPI dashboards that drive decisions.' },
  { icon: 'rocket', title: 'Freelance Delivery', text: 'End-to-end delivery from idea to launch — clear communication, fast iterations.' },
]

const dev = (n, v = 'original') => `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${n}/${n}-${v}.svg`
const svg = (body) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${body}</svg>`)}`
// generic glyphs for BI tools that have no open icon
const biIcon = svg('<rect x="3" y="11" width="4" height="10" rx="1" fill="#f2c811"/><rect x="9" y="7" width="4" height="14" rx="1" fill="#e8b10c"/><rect x="15" y="3" width="4" height="18" rx="1" fill="#c99700"/>')
const sheetIcon = svg('<rect x="3" y="3" width="18" height="18" rx="3" fill="#1f9d55"/><path d="M8 8l8 8M16 8l-8 8" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>')

export const skillGroups = [
  {
    title: 'Frontend',
    items: [
      { name: 'React', icon: dev('react') },
      { name: 'Next.js', icon: dev('nextjs'), invert: true },
      { name: 'TypeScript', icon: dev('typescript') },
      { name: 'JavaScript', icon: dev('javascript') },
      { name: 'Tailwind CSS', icon: dev('tailwindcss') },
      { name: 'HTML5', icon: dev('html5') },
      { name: 'CSS3', icon: dev('css3') },
      { name: 'Blazor', icon: dev('dotnetcore') },
    ],
  },
  {
    title: 'Backend',
    items: [
      { name: 'Node.js', icon: dev('nodejs') },
      { name: 'Express', icon: dev('express'), invert: true },
      { name: 'C#', icon: dev('csharp') },
      { name: 'MongoDB', icon: dev('mongodb') },
      { name: 'MySQL', icon: dev('mysql') },
      { name: 'PostgreSQL', icon: dev('postgresql') },
      { name: 'Supabase', icon: dev('supabase') },
    ],
  },
  {
    title: 'Data & Analytics',
    items: [
      { name: 'Python', icon: dev('python') },
      { name: 'Pandas', icon: dev('pandas') },
      { name: 'NumPy', icon: dev('numpy') },
      { name: 'Jupyter', icon: dev('jupyter') },
      { name: 'Matplotlib', icon: dev('matplotlib') },
      { name: 'SQL Server', icon: dev('microsoftsqlserver') },
      { name: 'Power BI', icon: biIcon },
      { name: 'Excel', icon: sheetIcon },
    ],
  },
  {
    title: 'DevOps & Tools',
    items: [
      { name: 'Docker', icon: dev('docker') },
      { name: 'Nginx', icon: dev('nginx') },
      { name: 'Linux', icon: dev('linux') },
      { name: 'Git', icon: dev('git') },
      { name: 'GitHub', icon: dev('github'), invert: true },
      { name: 'Vercel', icon: dev('vercel'), invert: true },
      { name: 'Netlify', icon: dev('netlify') },
      { name: 'Postman', icon: dev('postman') },
    ],
  },
]
