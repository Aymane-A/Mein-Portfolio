/**
 * Module de données : Projets du portfolio
 *
 * Responsabilité :
 * Centraliser la définition structurée des cinq projets présentés
 * dans la section « Projets » (ordre, textes, technologies, captures et liens).
 *
 * Interaction :
 * Ce fichier est importé par `src/components/projects.js` pour mettre à jour
 * dynamiquement le panneau de présentation et précharger les visuels.
 */

/** Identifiants des cinq onglets de projets dans leur ordre d'affichage. */
export type ProjectId = 'atlas' | 'cv' | 'medical' | 'ntt' | 'autoprepa'

/** Configuration de l'aperçu visuel d'un projet (capture d'écran ou logo). */
export interface ProjectPreview {
  kind: ProjectId
  mode: 'screenshot' | 'logo'
  image: string
  url?: string
  number: string
  caption: string
  tag: string
}

/** Lien externe associé à un projet (ex. dépôt GitHub). */
export interface ProjectExternalLink {
  label: string
  url: string
}

/** Structure complète d'un projet affiché dans le portfolio. */
export interface ProjectItem {
  type: string
  name: string
  description: string
  technologies: string[]
  period: string
  subtitle: string
  capabilities?: string[]
  link?: ProjectExternalLink
  preview: ProjectPreview
}

/** Dictionnaire indexé par identifiant d'onglet (`data-project`). */
export const projectData: Record<ProjectId, ProjectItem> = {
  atlas: {
    type: 'TRADING · PRÉVISION DE VOLATILITÉ',
    name: 'AtlasQuant AI',
    description:
      'Prévision de la volatilité BTC/USDT avec validation walk-forward et suivi automatisé en paper trading.',
    technologies: [
      'Python',
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'FastAPI',
      'Docker',
      'GitHub Actions',
      'React.js',
      'Node.js',
      'Binance API',
    ],
    period: 'octobre 2026 à aujourd’hui · Projet personnel',
    subtitle: '',
    preview: {
      kind: 'atlas',
      mode: 'screenshot',
      image: 'img/projects/atlasquant.jpg',
      number: '01 / 05',
      caption: 'BTC/USDT · prévision · paper trading',
      tag: 'APERÇU PROJET',
    },
  },
  cv: {
    type: 'ANALYSE DE CV',
    name: 'CVision',
    description:
      'Application web d’analyse de CV avec fonctionnalités d’IA pour faciliter l’évaluation des candidatures et l’analyse des compétences, avec un tableau de bord pour les recruteurs.',
    technologies: [
      'Python',
      'JavaScript',
      'React.js',
      'Node.js',
      'MongoDB',
      'HTML',
      'CSS',
      'Prompt Engineering',
    ],
    period: 'octobre 2026 à aujourd’hui · Projet personnel',
    subtitle: 'Analyseur de CV propulsé par l’IA et tableau de bord recruteur',
    preview: {
      kind: 'cv',
      mode: 'screenshot',
      image: 'img/projects/cvision.png',
      url: 'https://cv-analyzer-nu-lemon.vercel.app',
      number: '02 / 05',
      caption: 'CV · analyse · recrutement',
      tag: 'APERÇU PROJET',
    },
  },
  medical: {
    type: 'RAG MÉDICAL',
    name: 'Chatbot médical',
    description: 'Chatbot de questions-réponses médical basé sur une architecture RAG.',
    technologies: ['Python', 'Flask', 'LangChain', 'Pinecone', 'Docker', 'GitHub', 'AWS'],
    period: '',
    subtitle: 'Questions-réponses avec LangChain et Pinecone',
    preview: {
      kind: 'medical',
      mode: 'screenshot',
      image: 'img/projects/medical-chatbot.jpg',
      number: '03 / 05',
      caption: 'RAG · questions-réponses médicales',
      tag: 'APERÇU PROJET',
    },
  },
  ntt: {
    type: 'STAGE',
    name: 'NTT DATA',
    description:
      'Workflow de génération de documents au sein d’un chatbot RAG existant, orchestré avec LangChain et LangGraph, avec export PDF, DOCX, JSON, CSV, XLSX et TXT.',
    technologies: ['Python', 'LangChain', 'LangGraph', 'RAG'],
    period: 'juillet à septembre 2026',
    subtitle: '',
    preview: {
      kind: 'ntt',
      mode: 'logo',
      image: 'img/projects/ntt-data-logo.svg',
      number: '04 / 05',
      caption: 'RAG · génération de documents',
      tag: 'EXPÉRIENCE · STAGE',
    },
  },
  autoprepa: {
    type: 'MACHINE LEARNING · DATA PREPROCESSING',
    name: 'AutoPrepa',
    description:
      'AutoPrepa is a university engineering project that combines a scikit-learn-compatible preprocessing engine with a local desktop and web application. It provides a structured workflow for inspecting, preparing, transforming, and evaluating tabular datasets for machine learning.',
    capabilities: [
      'Exploratory data analysis & statistical recommendations',
      'Automated & configurable preprocessing pipelines',
      'Imputation, scaling, encoding & outlier handling',
      'Feature Engineering & selection',
      'Custom KNN engine & Nested Cross-Validation',
      'Protected final holdout evaluation',
      'Optional MLflow tracking & local Ollama LLM assistance',
    ],
    technologies: [
      'Python',
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'FastAPI',
      'React',
      'Tkinter',
      'MLflow',
      'Ollama',
    ],
    period: 'Version 1.0.0 released · University Engineering Project',
    subtitle: 'A complete environment for intelligent and reproducible data preparation.',
    link: {
      label: 'GitHub · Auto-Preprocessor',
      url: 'https://github.com/Aymane-A/Auto-Preprocessor',
    },
    preview: {
      kind: 'autoprepa',
      mode: 'screenshot',
      image: 'img/projects/autoprepa.jpg',
      number: '05 / 05',
      caption: 'tabular · pipeline · validation · mlflow',
      tag: 'APERÇU PROJET',
    },
  },
}
