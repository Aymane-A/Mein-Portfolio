/**
 * Module de données : Compétences et outils techniques (Techstack)
 *
 * Responsabilité :
 * Définir les 5 catégories et les 37 compétences affichées dans la section
 * « My Techstack ». Chaque entrée associe un nom lisible à un identifiant
 * d'icône SVG locale située dans `public/img/skills/`.
 *
 * Interaction :
 * - Consommé à l'exécution par `src/components/skills.js` pour générer le DOM.
 * - Consommé en développement par `scripts/generate-skill-icons.mjs` pour
 *   régénérer les SVG locaux.
 */

export type TechSkill = { name: string; logo: string }
export type TechCategory = { label: string; skills: TechSkill[] }

export const categories: TechCategory[] = [
  {
    label: '01 / LANGAGES',
    skills: [
      { name: 'Python', logo: 'python' },
      { name: 'C', logo: 'c' },
      { name: 'JavaScript', logo: 'javascript' },
      { name: 'TypeScript', logo: 'typescript' },
    ],
  },
  {
    label: '02 / IA & DONNÉES',
    skills: [
      { name: 'RAG', logo: 'concept-search' },
      { name: 'Prompt Engineering', logo: 'concept-message' },
      { name: 'Bases de données vectorielles', logo: 'concept-database' },
      { name: 'Scikit-learn', logo: 'scikitlearn' },
      { name: 'Pandas', logo: 'pandas' },
      { name: 'NumPy', logo: 'numpy' },
      { name: 'TensorFlow', logo: 'tensorflow' },
      { name: 'PyTorch', logo: 'pytorch' },
      { name: 'LangChain', logo: 'langchain' },
      { name: 'LangGraph', logo: 'concept-workflow' },
      { name: 'Pydantic', logo: 'pydantic' },
      { name: 'Pinecone', logo: 'pinecone' },
    ],
  },
  {
    label: '03 / INTERFACES',
    skills: [
      { name: 'HTML', logo: 'html5' },
      { name: 'CSS', logo: 'css3' },
      { name: 'React.js', logo: 'react' },
      { name: 'Vue.js', logo: 'vuedotjs' },
      { name: 'Node.js', logo: 'nodedotjs' },
      { name: 'FastAPI', logo: 'fastapi' },
      { name: 'Flask', logo: 'flask' },
      { name: 'API REST', logo: 'concept-plug' },
    ],
  },
  {
    label: '04 / SYSTÈMES',
    skills: [
      { name: 'PostgreSQL', logo: 'postgresql' },
      { name: 'MySQL', logo: 'mysql' },
      { name: 'MongoDB', logo: 'mongodb' },
      { name: 'DBeaver', logo: 'dbeaver' },
    ],
  },
  {
    label: '05 / DEVOPS & CLOUD',
    skills: [
      { name: 'Docker', logo: 'docker' },
      { name: 'Git', logo: 'git' },
      { name: 'GitHub', logo: 'github' },
      { name: 'GitLab', logo: 'gitlab' },
      { name: 'Jenkins', logo: 'jenkins' },
      { name: 'CI/CD', logo: 'concept-git-branch' },
      { name: 'DevOps', logo: 'concept-infinity' },
      { name: 'Linux', logo: 'linux' },
      { name: 'Amazon Web Services (AWS)', logo: 'amazonwebservices' },
    ],
  },
]
