export interface ProfileLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  highlights: string[];
}

export interface ProjectItem {
  name: string;
  stack: string;
  githubUrl?: string;
  liveUrl?: string;
  highlights: string[];
}

export interface SkillGroup {
  category: string;
  items: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  year: string;
}

export const profile = {
  name: "Sankalp Pimpalkar",
  role: "Backend & AI Software Engineer",
  location: "Navi Mumbai, Maharashtra",
  email: "sankalp.pimpalkar.dev@gmail.com",
  siteUrl: "https://shanky.in",
  summary:
    "Backend & AI Software Engineer specializing in high-throughput APIs and event-driven systems using Python, FastAPI, Node.js, PostgreSQL, and Redis. Proven track record shipping production LLM integrations and long-term memory for an AI chat product, alongside building multi-step RAG/MCP agents and LLM-as-a-judge evaluation pipelines (lifting retrieval accuracy from 60% to 80%).",
  links: [
    {
      label: "Email",
      href: "mailto:sankalp.pimpalkar.dev@gmail.com",
    },
    {
      label: "GitHub",
      href: "https://github.com/SankalpPimpalkar",
      external: true,
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/sankalp-pimpalkar-179bbb269/",
      external: true,
    },
    {
      label: "LeetCode",
      href: "https://leetcode.com/u/tty9fx29DP/",
      external: true,
    },
    {
      label: "Resume (PDF)",
      href: "/Sankalp_Pimpalkar_Resume.pdf",
      external: true,
    },
  ] satisfies ProfileLink[],
};

export const experience: ExperienceItem[] = [
  {
    company: "Sandeep Sawant Group",
    role: "Full Stack Developer",
    period: "Feb 2026 – Nov 2026",
    highlights: [
      "Architected and delivered, as sole developer, a real estate platform on Next.js and Supabase (400+ listings, lead dashboard, CMS, analytics, and ad modules), driving 12k+ visits and 50+ leads in 3 months.",
      "Cut page load time from 10s to 3s using SSR, ISR, device-specific image quality, and Supabase Image Optimization with caching.",
      "Engineered an agent dashboard for lead-status tracking, raising agent productivity by 40%.",
      "Implemented CI/CD that blocks failed builds from production, shipping features and fixes on a two-week cycle behind Nginx on a VPS.",
    ],
  },
  {
    company: "UnifyXperts",
    role: "Full Stack Developer Intern",
    period: "Aug 2025 – Oct 2025",
    highlights: [
      "Owned backend scripting and architecture replanning for 2 client platforms (solar energy, remote temperature monitoring) on the Frappe Framework (Python, JavaScript).",
      "Decoupled non-critical tasks into message queues, improving API response time by 60%.",
      "Engineered scheduled jobs that poll client servers and sync data to the CRM, replacing manual sync and reducing failures.",
    ],
  },
  {
    company: "Willow Institute",
    role: "Founding Full Stack Developer",
    period: "Mar 2025 – Aug 2025",
    highlights: [
      "Architected the backend and MongoDB schema for Opus AI, an AI chat product, using Node.js and Next.js in a 3-developer team.",
      "Integrated LLMs into the product, working on prompts and the long-term memory system behind personalized chats.",
      "Improved message streaming response time by 50% by moving database inserts to a queue.",
    ],
  },
  {
    company: "SuperCeuticals Pvt. Ltd",
    role: "Full Stack Developer Intern",
    period: "Jul 2024 – Sep 2024",
    highlights: [
      "Migrated a legacy Angular app to React.js with a user-centric redesign and Hindi, English, and Marathi support.",
      "Cut load time from 8s to 5s and the initial JS bundle from 120KB to 60KB, helped by image optimization.",
      "Reduced redundant API calls with TanStack Query response caching and avoided unnecessary re-renders by memoizing React components.",
      "Implemented a JWT-authenticated dashboard with role-based access control for admin and user roles.",
    ],
  },
];

export const projects: ProjectItem[] = [
  {
    name: "URL Shortener",
    stack: "FastAPI, PostgreSQL, Redis Streams, TimescaleDB, Docker",
    githubUrl: "https://github.com/SankalpPimpalkar/url-shortener",
    highlights: [
      "Sustained 1,470 req/s with 32 ms p95 redirect latency and zero failures across 441K requests (99:1 read/write, single-node Docker Compose, Locust).",
      "Engineered idempotent short-link creation using salted SHA-256 and 7-character Base62 IDs, with collision and concurrent-insert handling, plus a Redis read-through cache with database fallback.",
      "Decoupled click tracking through Redis Streams consumer groups with batched writes, acknowledgements, and stale-message reclaim, ingesting 1,434 events/s into TimescaleDB.",
    ],
  },
  {
    name: "AI Agent Service",
    stack: "FastAPI, LangChain, LangGraph, ChromaDB, Ollama, MCP",
    githubUrl: "https://github.com/SankalpPimpalkar/ai-agent",
    highlights: [
      "Architected a multi-step tool-calling agent over local, RAG, and MCP tools (stdio and SSE), with persistent session memory and token streaming.",
      "Engineered RAG ingestion and retrieval for PDF, DOCX, Markdown, and text, plus context pruning and summarization for long conversations.",
      "Built an LLM-as-a-judge evaluation suite (correctness, relevance, groundedness, retrieval) with LangSmith sync, raising the RAG score from 60% to 80% on 26 test cases.",
    ],
  },
];

export const skills: SkillGroup[] = [
  {
    category: "Languages",
    items: "Python, JavaScript, TypeScript, SQL, C++",
  },
  {
    category: "Backend & APIs",
    items:
      "FastAPI, Node.js, Express.js, Django, Frappe, REST APIs, OpenAPI, WebSockets, Server-Sent Events (SSE), JWT",
  },
  {
    category: "Databases & Caching",
    items:
      "PostgreSQL, TimescaleDB, Redis, Redis Streams, MySQL, MongoDB, SQLite, Supabase, SQLModel, Alembic",
  },
  {
    category: "GenAI & Agentic Systems",
    items:
      "LLM Integration, Prompt Engineering, RAG, AI Agents, Tool Calling, Model Context Protocol (MCP), LangChain, LangGraph, LangSmith, LLM Evaluation, Embeddings, ChromaDB, pgvector, Ollama, Hugging Face",
  },
  {
    category: "Architecture & DevOps",
    items:
      "System Design, Event-Driven Architecture, Caching, Message Queues, Background Workers, Docker, Docker Compose, CI/CD, Nginx, Linux, AWS, Git, pytest, Locust",
  },
  {
    category: "Frontend",
    items: "React.js, Next.js, SSR, ISR, TanStack Query, Tailwind CSS",
  },
];

export const education: EducationItem[] = [
  {
    institution: "Terna Engineering College, University of Mumbai",
    degree: "B.E. in Mechatronics Engineering",
    year: "2022 - 2026",
  },
];

export const seo = {
  title: "Sankalp Pimpalkar | Backend & AI Software Engineer",
  description:
    "Portfolio of Sankalp Pimpalkar, a Backend & AI Software Engineer in Navi Mumbai specializing in Python, FastAPI, Node.js, PostgreSQL, Redis, event-driven architectures, and production LLM/RAG agents.",
  twitterHandle: "@Sankalp2310",
  keywords: [
    "Sankalp Pimpalkar",
    "Backend Engineer",
    "AI Software Engineer",
    "Full Stack Developer",
    "Python",
    "FastAPI",
    "Node.js",
    "TypeScript",
    "PostgreSQL",
    "Redis",
    "TimescaleDB",
    "Event-Driven Architecture",
    "LLM Integration",
    "RAG",
    "AI Agents",
    "LangChain",
    "LangGraph",
    "Model Context Protocol",
    "MCP",
    "Next.js",
    "Software Engineer India",
    "Navi Mumbai",
  ],
};
