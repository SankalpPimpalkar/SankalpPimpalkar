-- Seed data mirroring src/data/portfolio.ts (idempotent when tables are empty)

insert into public.portfolio_profile (
  id,
  name,
  role,
  location,
  email,
  site_url,
  summary,
  resume_path,
  image_path,
  seo_title,
  seo_description,
  twitter_handle,
  seo_keywords
)
values (
  1,
  'Sankalp Pimpalkar',
  'Backend & AI Software Engineer',
  'Navi Mumbai, Maharashtra',
  'sankalp.pimpalkar.dev@gmail.com',
  'https://shanky.in',
  'Backend & AI Software Engineer specializing in high-throughput APIs and event-driven systems using Python, FastAPI, Node.js, PostgreSQL, and Redis. Proven track record shipping production LLM integrations and long-term memory for an AI chat product, alongside building multi-step RAG/MCP agents and LLM-as-a-judge evaluation pipelines (lifting retrieval accuracy from 60% to 80%).',
  null,
  null,
  'Sankalp Pimpalkar | Backend & AI Software Engineer',
  'Portfolio of Sankalp Pimpalkar, a Backend & AI Software Engineer in Navi Mumbai specializing in Python, FastAPI, Node.js, PostgreSQL, Redis, event-driven architectures, and production LLM/RAG agents.',
  '@Sankalp2310',
  array[
    'Sankalp Pimpalkar',
    'Backend Engineer',
    'AI Software Engineer',
    'Full Stack Developer',
    'Python',
    'FastAPI',
    'Node.js',
    'TypeScript',
    'PostgreSQL',
    'Redis',
    'TimescaleDB',
    'Event-Driven Architecture',
    'LLM Integration',
    'RAG',
    'AI Agents',
    'LangChain',
    'LangGraph',
    'Model Context Protocol',
    'MCP',
    'Next.js',
    'Software Engineer India',
    'Navi Mumbai'
  ]
)
on conflict (id) do nothing;

insert into public.portfolio_links (label, href, external, is_resume, sort_order, is_visible)
select v.label, v.href, v.external, v.is_resume, v.sort_order, true
from (
  values
    ('Email', 'mailto:sankalp.pimpalkar.dev@gmail.com', false, false, 1),
    ('GitHub', 'https://github.com/SankalpPimpalkar', true, false, 2),
    ('LinkedIn', 'https://www.linkedin.com/in/sankalp-pimpalkar-179bbb269/', true, false, 3),
    ('LeetCode', 'https://leetcode.com/u/tty9fx29DP/', true, false, 4),
    ('Resume (PDF)', '/Sankalp_Pimpalkar_Resume.pdf', true, true, 5)
) as v(label, href, external, is_resume, sort_order)
where not exists (select 1 from public.portfolio_links);

insert into public.portfolio_experience (company, role, period, highlights, sort_order, is_visible)
select v.company, v.role, v.period, v.highlights, v.sort_order, true
from (
  values
    (
      'Sandeep Sawant Group',
      'Full Stack Developer',
      'Feb 2026 – Nov 2026',
      array[
        'Architected and delivered, as sole developer, a real estate platform on Next.js and Supabase (400+ listings, lead dashboard, CMS, analytics, and ad modules), driving 12k+ visits and 50+ leads in 3 months.',
        'Cut page load time from 10s to 3s using SSR, ISR, device-specific image quality, and Supabase Image Optimization with caching.',
        'Engineered an agent dashboard for lead-status tracking, raising agent productivity by 40%.',
        'Implemented CI/CD that blocks failed builds from production, shipping features and fixes on a two-week cycle behind Nginx on a VPS.'
      ],
      1
    ),
    (
      'UnifyXperts',
      'Full Stack Developer Intern',
      'Aug 2025 – Oct 2025',
      array[
        'Owned backend scripting and architecture replanning for 2 client platforms (solar energy, remote temperature monitoring) on the Frappe Framework (Python, JavaScript).',
        'Decoupled non-critical tasks into message queues, improving API response time by 60%.',
        'Engineered scheduled jobs that poll client servers and sync data to the CRM, replacing manual sync and reducing failures.'
      ],
      2
    ),
    (
      'Willow Institute',
      'Founding Full Stack Developer',
      'Mar 2025 – Aug 2025',
      array[
        'Architected the backend and MongoDB schema for Opus AI, an AI chat product, using Node.js and Next.js in a 3-developer team.',
        'Integrated LLMs into the product, working on prompts and the long-term memory system behind personalized chats.',
        'Improved message streaming response time by 50% by moving database inserts to a queue.'
      ],
      3
    ),
    (
      'SuperCeuticals Pvt. Ltd',
      'Full Stack Developer Intern',
      'Jul 2024 – Sep 2024',
      array[
        'Migrated a legacy Angular app to React.js with a user-centric redesign and Hindi, English, and Marathi support.',
        'Cut load time from 8s to 5s and the initial JS bundle from 120KB to 60KB, helped by image optimization.',
        'Reduced redundant API calls with TanStack Query response caching and avoided unnecessary re-renders by memoizing React components.',
        'Implemented a JWT-authenticated dashboard with role-based access control for admin and user roles.'
      ],
      4
    )
) as v(company, role, period, highlights, sort_order)
where not exists (select 1 from public.portfolio_experience);

insert into public.portfolio_projects (name, stack, github_url, live_url, highlights, sort_order, is_visible)
select v.name, v.stack, v.github_url, v.live_url, v.highlights, v.sort_order, true
from (
  values
    (
      'URL Shortener',
      'FastAPI, PostgreSQL, Redis Streams, TimescaleDB, Docker',
      'https://github.com/SankalpPimpalkar/url-shortener',
      null::text,
      array[
        'Sustained 1,470 req/s with 32 ms p95 redirect latency and zero failures across 441K requests (99:1 read/write, single-node Docker Compose, Locust).',
        'Engineered idempotent short-link creation using salted SHA-256 and 7-character Base62 IDs, with collision and concurrent-insert handling, plus a Redis read-through cache with database fallback.',
        'Decoupled click tracking through Redis Streams consumer groups with batched writes, acknowledgements, and stale-message reclaim, ingesting 1,434 events/s into TimescaleDB.'
      ],
      1
    ),
    (
      'AI Agent Service',
      'FastAPI, LangChain, LangGraph, ChromaDB, Ollama, MCP',
      'https://github.com/SankalpPimpalkar/ai-agent',
      null::text,
      array[
        'Architected a multi-step tool-calling agent over local, RAG, and MCP tools (stdio and SSE), with persistent session memory and token streaming.',
        'Engineered RAG ingestion and retrieval for PDF, DOCX, Markdown, and text, plus context pruning and summarization for long conversations.',
        'Built an LLM-as-a-judge evaluation suite (correctness, relevance, groundedness, retrieval) with LangSmith sync, raising the RAG score from 60% to 80% on 26 test cases.'
      ],
      2
    )
) as v(name, stack, github_url, live_url, highlights, sort_order)
where not exists (select 1 from public.portfolio_projects);

insert into public.portfolio_skills (category, items, sort_order, is_visible)
select v.category, v.items, v.sort_order, true
from (
  values
    ('Languages', 'Python, JavaScript, TypeScript, SQL, C++', 1),
    ('Backend & APIs', 'FastAPI, Node.js, Express.js, Django, Frappe, REST APIs, OpenAPI, WebSockets, Server-Sent Events (SSE), JWT', 2),
    ('Databases & Caching', 'PostgreSQL, TimescaleDB, Redis, Redis Streams, MySQL, MongoDB, SQLite, Supabase, SQLModel, Alembic', 3),
    ('GenAI & Agentic Systems', 'LLM Integration, Prompt Engineering, RAG, AI Agents, Tool Calling, Model Context Protocol (MCP), LangChain, LangGraph, LangSmith, LLM Evaluation, Embeddings, ChromaDB, pgvector, Ollama, Hugging Face', 4),
    ('Architecture & DevOps', 'System Design, Event-Driven Architecture, Caching, Message Queues, Background Workers, Docker, Docker Compose, CI/CD, Nginx, Linux, AWS, Git, pytest, Locust', 5),
    ('Frontend', 'React.js, Next.js, SSR, ISR, TanStack Query, Tailwind CSS', 6)
) as v(category, items, sort_order)
where not exists (select 1 from public.portfolio_skills);

insert into public.portfolio_education (institution, degree, year, sort_order, is_visible)
select v.institution, v.degree, v.year, v.sort_order, true
from (
  values
    ('Terna Engineering College, University of Mumbai', 'B.E. in Mechatronics Engineering', '2022 - 2026', 1)
) as v(institution, degree, year, sort_order)
where not exists (select 1 from public.portfolio_education);
