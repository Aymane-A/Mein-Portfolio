export const person = {
  name: 'Aymane',
  role: 'AI student & software developer',
  school: 'École Supérieure de Technologie de Tétouan (EST Tétouan)',
}

export const skills = [
  { group: 'Artificial Intelligence', items: ['Python', 'RAG', 'Gaussian HMM'] },
  { group: 'Software Engineering', items: ['React', 'Vite', 'Node.js', 'Express'] },
  { group: 'Databases', items: ['PostgreSQL'] },
  { group: 'DevOps / MLOps', items: ['DevOps coursework'] },
]

export const projects = [
  {
    id: '01',
    name: 'AtlasQuant AI',
    summary: 'A full-stack quantitative trading SaaS built with React, Vite, Node, Express and PostgreSQL.',
    media: '/screenshots/atlasquant.jpg',
  },
  {
    id: '02',
    name: 'CV Analyzer',
    summary: '',
    media: '/screenshots/cv-analyzer.jpg',
  },
]

export const journey = [
  {
    kind: 'Education',
    title: 'Artificial Intelligence student',
    place: 'EST Tétouan',
    detail: 'Coursework across AI, DevOps and web development.',
  },
  {
    kind: 'Associative involvement',
    title: 'Enactus Tétouan',
    place: 'EST Tétouan chapter',
    detail: '',
  },
]

export const contactEmail = import.meta.env.VITE_CONTACT_EMAIL || 'hello@aymane.example'
