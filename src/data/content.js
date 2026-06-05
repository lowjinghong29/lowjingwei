// ============================================================
//  CLASSIFIED DOSSIER // SUBJECT: LOW JING WEI
//  Single source of truth for all portfolio content.
// ============================================================

export const identity = {
  name: 'LOW JING WEI',
  nameFragments: ['LOW', 'JING', 'WEI'],
  callsign: 'LJW',
  role: 'DESIGN ENGINEER',
  discipline: 'ELECTRICAL & ELECTRONICS // SYSTEMS R&D',
  tagline: 'Engineering systems that teach, test and transmit.',
  location: 'KUALA LUMPUR, MY',
  coordinates: '3.2089° N, 101.6700° E',
  status: 'OPERATIONAL',
  email: 'lowjingwei19@gmail.com',
  phone: '018-9626326',
  address: 'Taman Jinjang Baru, 52000 Kuala Lumpur',
};

export const about = {
  heading: 'DOSSIER',
  lead: 'A motivated electrical & electronics engineer operating at the seam between hardware R&D and the people who use it.',
  body: [
    'I design and develop electrical-electronic training systems — the kind that turn abstract theory into something a student can wire, power and break. My work runs from PLC, hydraulic and pneumatic system design through QA/QC validation, on-site commissioning and the after-sales training that keeps it all alive in the field.',
    'I am not only a bench engineer. I translate engineering into language clients understand — tender specification compliance, technical sales presentations, and long-term institutional relationships. Hands-on foundation: low-voltage switchboard construction, ladder-logic control systems and Factory Acceptance Testing.',
  ],
  trajectory: {
    label: 'TRAJECTORY',
    text: 'Channeling an engineering and applied-science foundation toward the medical & healthcare technology field — where precision systems, safety and human impact converge.',
  },
};

export const capabilities = [
  {
    id: '01',
    title: 'PLC & CONTROL SYSTEMS',
    desc: 'Programmable logic control, ladder-diagram logic and industrial automation for training and live systems.',
    tags: ['PLC', 'LADDER LOGIC', 'AUTOMATION'],
  },
  {
    id: '02',
    title: 'HYDRAULICS & PNEUMATICS',
    desc: 'Design and R&D of fluid-power and pneumatic training platforms — schematics to functioning rigs.',
    tags: ['HYDRAULICS', 'PNEUMATICS', 'FLUID POWER'],
  },
  {
    id: '03',
    title: 'QA / QC VALIDATION',
    desc: 'Quality assurance, factory acceptance testing and compliance verification before anything ships.',
    tags: ['QA/QC', 'FAT', 'COMPLIANCE'],
  },
  {
    id: '04',
    title: 'COMMISSIONING & SUPPORT',
    desc: 'On-site commissioning at client institutions plus hands-on training and after-sales support.',
    tags: ['COMMISSIONING', 'TRAINING', 'SUPPORT'],
  },
  {
    id: '05',
    title: 'TECHNICAL SALES',
    desc: 'Tender specification compliance and product presentations that close the gap between engineering and the client.',
    tags: ['TENDER SPEC', 'PRESENTATION', 'CLIENT'],
  },
  {
    id: '06',
    title: 'TOOLING & SYSTEMS',
    desc: 'Comfortable across VS Code, Linux OS and the Microsoft stack. Trilingual operator: EN / MS / ZH.',
    tags: ['LINUX', 'VS CODE', 'EN/MS/ZH'],
  },
];

export const experience = [
  {
    period: '2023 — PRESENT',
    role: 'DESIGN ENGINEER',
    org: 'Vision Venture Technology Sdn. Bhd.',
    status: 'ACTIVE',
    points: [
      'Design & R&D on electrical-electronic training systems — PLC, hydraulics, pneumatics.',
      'QA/QC testing and validation of delivered systems.',
      'Assisting sales management with tender specification compliance.',
      'On-site commissioning at client institutions.',
      'Conducting training, after-sales support and relationship management with lecturers.',
      'Delivering technical sales presentations to prospective clients.',
    ],
  },
];

export const education = [
  {
    period: '2019 — 2022',
    title: 'B.ENG (HONS) ELECTRICAL & ELECTRONICS ENGINEERING',
    org: 'Tunku Abdul Rahman University of Management and Technology',
    metrics: [
      { k: 'CGPA', v: '3.66' },
      { k: 'AWARD', v: 'SCHOLARSHIP' },
    ],
  },
  {
    period: '2017 — 2019',
    title: 'DIPLOMA IN TECHNOLOGY (ELECTRONIC ENGINEERING)',
    org: 'Tunku Abdul Rahman University of Management and Technology',
    metrics: [
      { k: 'CGPA', v: '3.74' },
      { k: 'AWARD', v: 'SCHOLARSHIP' },
    ],
  },
  {
    period: '2016',
    title: 'SIJIL PELAJARAN MALAYSIA (SPM)',
    org: 'SMK Jinjang, Kuala Lumpur',
    metrics: [
      { k: 'RESULT', v: '4A+ / 3A / 3A-' },
      { k: 'STREAM', v: 'PURE SCIENCE' },
    ],
  },
];

export const contact = {
  heading: 'OPEN CHANNEL',
  line: 'Available for engineering, R&D and medical-technology opportunities.',
  email: 'lowjingwei19@gmail.com',
  phone: '018-9626326',
  location: 'Kuala Lumpur, Malaysia',
  languages: ['ENGLISH', 'MALAY', 'MANDARIN'],
};

export const nav = [
  { id: 'hero', label: 'INDEX', n: '00' },
  { id: 'about', label: 'DOSSIER', n: '01' },
  { id: 'capabilities', label: 'SYSTEMS', n: '02' },
  { id: 'experience', label: 'FIELD LOG', n: '03' },
  { id: 'education', label: 'CREDENTIALS', n: '04' },
  { id: 'contact', label: 'CONTACT', n: '05' },
];
