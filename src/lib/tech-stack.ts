import { inspectForSecrets } from "@/lib/secret-guard";

export const TECH_STACK_CATEGORIES = [
  "frontend",
  "backend",
  "database",
  "mobile",
  "deployment",
  "ai",
  "styling",
  "language",
  "auth",
  "payments",
  "messaging",
  "storage",
  "analytics",
  "testing",
  "devops",
  "desktop",
  "cms",
  "web3",
  "infra",
  "other",
] as const;

export type BuiltInTechStackCategory = (typeof TECH_STACK_CATEGORIES)[number];

/**
 * Built-in aspect key or a user-defined custom category label.
 */
export type TechStackCategory = BuiltInTechStackCategory | (string & {});

export const PRIMARY_TECH_STACK_CATEGORIES: readonly BuiltInTechStackCategory[] = [
  "frontend",
  "backend",
  "database",
  "mobile",
  "deployment",
  "ai",
];

const PRIMARY_SET = new Set<string>(PRIMARY_TECH_STACK_CATEGORIES);

export const EXTENDED_TECH_STACK_CATEGORIES: readonly BuiltInTechStackCategory[] =
  TECH_STACK_CATEGORIES.filter((cat) => !PRIMARY_SET.has(cat));

export const TECH_STACK_CATEGORY_LABELS: Record<
  BuiltInTechStackCategory,
  string
> = {
  frontend: "Frontend",
  backend: "Backend & API",
  database: "Database & ORM",
  mobile: "Mobile",
  deployment: "Deployment & Hosting",
  ai: "AI & ML",
  styling: "Styling & UI",
  language: "Languages",
  auth: "Auth & Security",
  payments: "Payments & Billing",
  messaging: "Email & Messaging",
  storage: "Storage & Media",
  analytics: "Analytics & Monitoring",
  testing: "Testing & QA",
  devops: "DevOps & CI/CD",
  desktop: "Desktop",
  cms: "CMS & Content",
  web3: "Web3 & Blockchain",
  infra: "Runtime & Infra",
  other: "Other",
};

export interface TechCatalogEntry {
  name: string;
  aliases?: readonly string[];
  aspects: readonly BuiltInTechStackCategory[];
  group: string;
}

export const TECH_CATALOG: readonly TechCatalogEntry[] = [
  // Frontend frameworks & state
  {
    name: "React",
    aliases: ["reactjs", "react.js"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Next.js",
    aliases: ["next", "nextjs"],
    aspects: ["frontend", "backend"],
    group: "Frameworks & State",
  },
  {
    name: "TanStack Start",
    aliases: ["tanstack", "tss"],
    aspects: ["frontend", "backend"],
    group: "Frameworks & State",
  },
  {
    name: "TanStack Router",
    aliases: ["tanstack"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "TanStack Query",
    aliases: ["react query", "tanstack"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Vue",
    aliases: ["vuejs", "vue.js", "vue 3"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Nuxt",
    aliases: ["nuxtjs", "nuxt.js"],
    aspects: ["frontend", "backend"],
    group: "Frameworks & State",
  },
  {
    name: "Svelte",
    aliases: ["sveltejs"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "SvelteKit",
    aliases: ["svelte kit"],
    aspects: ["frontend", "backend"],
    group: "Frameworks & State",
  },
  {
    name: "Astro",
    aliases: ["astro.build"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Remix",
    aliases: ["remix run"],
    aspects: ["frontend", "backend"],
    group: "Frameworks & State",
  },
  {
    name: "React Router",
    aliases: ["react-router"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Angular",
    aliases: ["ng"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "SolidJS",
    aliases: ["solid", "solidstart"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Qwik",
    aliases: ["qwik city"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Vite",
    aliases: ["vitejs"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Redux Toolkit",
    aliases: ["redux", "rtk"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Zustand",
    aliases: [],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Jotai",
    aliases: [],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "HTMX",
    aliases: [],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },
  {
    name: "Gatsby",
    aliases: ["gatsbyjs"],
    aspects: ["frontend"],
    group: "Frameworks & State",
  },

  // Styling & UI (surfaced inside both Frontend and Styling & UI)
  {
    name: "Tailwind CSS",
    aliases: ["tailwind", "tailwindcss", "tw"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Emotion CSS",
    aliases: ["emotion", "@emotion/react", "@emotion/styled"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Material UI",
    aliases: ["mui", "@mui/material", "material-ui"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "shadcn/ui",
    aliases: ["shadcn", "shadcn ui"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Radix UI",
    aliases: ["radix"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Chakra UI",
    aliases: ["chakra"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Styled Components",
    aliases: ["styled-components"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Mantine",
    aliases: ["mantine ui"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Ant Design",
    aliases: ["antd"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "DaisyUI",
    aliases: ["daisy ui"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Headless UI",
    aliases: ["headlessui"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Bootstrap",
    aliases: ["bs5"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Sass / SCSS",
    aliases: ["sass", "scss"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "CSS Modules",
    aliases: ["css"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "Motion",
    aliases: ["framer motion", "framer-motion"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },
  {
    name: "GSAP",
    aliases: ["greensock"],
    aspects: ["frontend", "styling"],
    group: "Styling & UI",
  },

  // Languages
  {
    name: "TypeScript",
    aliases: ["ts"],
    aspects: ["frontend", "backend", "mobile", "language"],
    group: "Languages",
  },
  {
    name: "JavaScript",
    aliases: ["js", "ecmascript", "es6"],
    aspects: ["frontend", "backend", "language"],
    group: "Languages",
  },
  {
    name: "Python",
    aliases: ["py", "python3"],
    aspects: ["backend", "ai", "language"],
    group: "Languages",
  },
  {
    name: "Go",
    aliases: ["golang"],
    aspects: ["backend", "language", "infra"],
    group: "Languages",
  },
  {
    name: "Rust",
    aliases: ["rs", "cargo"],
    aspects: ["backend", "language", "desktop", "web3"],
    group: "Languages",
  },
  {
    name: "Java",
    aliases: ["jvm"],
    aspects: ["backend", "mobile", "language"],
    group: "Languages",
  },
  {
    name: "C#",
    aliases: ["csharp", "dotnet", ".net"],
    aspects: ["backend", "desktop", "language"],
    group: "Languages",
  },
  {
    name: "Kotlin",
    aliases: ["kt", "kmp"],
    aspects: ["mobile", "backend", "language"],
    group: "Languages",
  },
  {
    name: "Swift",
    aliases: ["ios"],
    aspects: ["mobile", "desktop", "language"],
    group: "Languages",
  },
  {
    name: "PHP",
    aliases: [],
    aspects: ["backend", "language"],
    group: "Languages",
  },
  {
    name: "Ruby",
    aliases: ["rb"],
    aspects: ["backend", "language"],
    group: "Languages",
  },
  {
    name: "SQL",
    aliases: ["postgres sql", "plpgsql"],
    aspects: ["database", "language"],
    group: "Languages",
  },
  {
    name: "Dart",
    aliases: [],
    aspects: ["mobile", "language"],
    group: "Languages",
  },
  {
    name: "Elixir",
    aliases: ["ex"],
    aspects: ["backend", "language"],
    group: "Languages",
  },
  {
    name: "C++",
    aliases: ["cpp"],
    aspects: ["desktop", "language"],
    group: "Languages",
  },
  {
    name: "Solidity",
    aliases: ["sol"],
    aspects: ["web3", "language"],
    group: "Languages",
  },

  // Backend Frameworks & APIs
  {
    name: "Node.js",
    aliases: ["node", "nodejs"],
    aspects: ["backend", "infra"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Express",
    aliases: ["expressjs", "express.js"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Hono",
    aliases: ["honojs"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Fastify",
    aliases: [],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "NestJS",
    aliases: ["nest", "nest.js"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Elysia",
    aliases: ["elysiajs"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Bun",
    aliases: ["bun.sh"],
    aspects: ["backend", "infra"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Deno",
    aliases: [],
    aspects: ["backend", "infra"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "FastAPI",
    aliases: ["fast api"],
    aspects: ["backend", "ai"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Django",
    aliases: ["drf", "django rest"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Flask",
    aliases: [],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Spring Boot",
    aliases: ["spring"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "ASP.NET Core",
    aliases: ["aspnet", "asp.net"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Ruby on Rails",
    aliases: ["rails", "ror"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Laravel",
    aliases: [],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Gin",
    aliases: ["gin-gonic"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Fiber",
    aliases: ["gofiber"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Axum",
    aliases: [],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "Actix Web",
    aliases: ["actix"],
    aspects: ["backend"],
    group: "Frameworks & Runtimes",
  },
  {
    name: "tRPC",
    aliases: [],
    aspects: ["backend", "frontend"],
    group: "APIs & Realtime",
  },
  {
    name: "GraphQL",
    aliases: ["gql"],
    aspects: ["backend", "frontend"],
    group: "APIs & Realtime",
  },
  {
    name: "Apollo",
    aliases: ["apollo graphql"],
    aspects: ["backend", "frontend"],
    group: "APIs & Realtime",
  },
  {
    name: "gRPC",
    aliases: ["protobuf"],
    aspects: ["backend"],
    group: "APIs & Realtime",
  },
  {
    name: "WebSockets",
    aliases: ["ws"],
    aspects: ["backend", "frontend"],
    group: "APIs & Realtime",
  },
  {
    name: "Socket.IO",
    aliases: ["socketio"],
    aspects: ["backend", "frontend"],
    group: "APIs & Realtime",
  },

  // Databases & ORMs
  {
    name: "PostgreSQL",
    aliases: ["postgres", "pg"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "MongoDB",
    aliases: ["mongo", "mongodb atlas"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "MySQL",
    aliases: [],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "MariaDB",
    aliases: [],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "SQLite",
    aliases: ["libsql"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Redis",
    aliases: ["valkey"],
    aspects: ["database", "infra"],
    group: "Databases",
  },
  {
    name: "Neon",
    aliases: ["neon postgres"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Supabase",
    aliases: [],
    aspects: ["database", "auth", "storage"],
    group: "Databases",
  },
  {
    name: "PlanetScale",
    aliases: [],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Turso",
    aliases: [],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Cloudflare D1",
    aliases: ["d1"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Cloudflare KV",
    aliases: ["kv"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Upstash",
    aliases: ["upstash redis"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Firebase Firestore",
    aliases: ["firestore", "firebase"],
    aspects: ["database", "auth"],
    group: "Databases",
  },
  {
    name: "DynamoDB",
    aliases: ["aws dynamodb"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "ClickHouse",
    aliases: [],
    aspects: ["database", "analytics"],
    group: "Databases",
  },
  {
    name: "Elasticsearch",
    aliases: ["elastic", "opensearch"],
    aspects: ["database"],
    group: "Databases",
  },
  {
    name: "Drizzle ORM",
    aliases: ["drizzle"],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },
  {
    name: "Prisma",
    aliases: ["prisma orm"],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },
  {
    name: "Mongoose",
    aliases: [],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },
  {
    name: "TypeORM",
    aliases: [],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },
  {
    name: "Sequelize",
    aliases: [],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },
  {
    name: "SQLAlchemy",
    aliases: [],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },
  {
    name: "Kysely",
    aliases: [],
    aspects: ["database", "backend"],
    group: "ORMs & Clients",
  },

  // Deployment & Hosting (also surfaced in Frontend & Backend)
  {
    name: "Vercel",
    aliases: [],
    aspects: ["frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Cloudflare Pages",
    aliases: ["cf pages"],
    aspects: ["frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Cloudflare Workers",
    aliases: ["cf workers", "workers", "cloudflare"],
    aspects: ["frontend", "backend", "deployment", "infra"],
    group: "Deployment",
  },
  {
    name: "Netlify",
    aliases: [],
    aspects: ["frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "GitHub Pages",
    aliases: ["gh pages"],
    aspects: ["frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Firebase Hosting",
    aliases: [],
    aspects: ["frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "AWS Amplify",
    aliases: ["amplify"],
    aspects: ["frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Railway",
    aliases: [],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Render",
    aliases: [],
    aspects: ["backend", "frontend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Fly.io",
    aliases: ["fly"],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "AWS",
    aliases: ["amazon web services", "ec2", "ecs"],
    aspects: ["backend", "deployment", "infra"],
    group: "Deployment",
  },
  {
    name: "AWS Lambda",
    aliases: ["lambda"],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Google Cloud Run",
    aliases: ["gcp", "cloud run"],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Azure App Service",
    aliases: ["azure"],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "DigitalOcean",
    aliases: ["do", "droplet"],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Heroku",
    aliases: [],
    aspects: ["backend", "deployment"],
    group: "Deployment",
  },
  {
    name: "Coolify",
    aliases: [],
    aspects: ["deployment", "devops"],
    group: "Deployment",
  },
  {
    name: "Docker",
    aliases: ["containers", "dockerfile"],
    aspects: ["backend", "deployment", "devops", "infra"],
    group: "Containers & CI",
  },
  {
    name: "Kubernetes",
    aliases: ["k8s"],
    aspects: ["deployment", "devops", "infra"],
    group: "Containers & CI",
  },

  // Mobile
  {
    name: "React Native",
    aliases: ["rn"],
    aspects: ["mobile"],
    group: "Frameworks",
  },
  {
    name: "Expo",
    aliases: ["expo router", "eas"],
    aspects: ["mobile", "deployment"],
    group: "Frameworks",
  },
  {
    name: "Flutter",
    aliases: [],
    aspects: ["mobile"],
    group: "Frameworks",
  },
  {
    name: "SwiftUI",
    aliases: [],
    aspects: ["mobile", "desktop"],
    group: "Frameworks",
  },
  {
    name: "Jetpack Compose",
    aliases: ["compose", "android"],
    aspects: ["mobile"],
    group: "Frameworks",
  },
  {
    name: "Capacitor",
    aliases: ["ionic"],
    aspects: ["mobile"],
    group: "Frameworks",
  },
  {
    name: "NativeWind",
    aliases: [],
    aspects: ["mobile", "styling"],
    group: "Styling & UI",
  },
  {
    name: "RevenueCat",
    aliases: [],
    aspects: ["mobile", "payments"],
    group: "App Infrastructure",
  },

  // AI & ML
  {
    name: "OpenAI SDK",
    aliases: ["openai", "gpt"],
    aspects: ["ai", "backend"],
    group: "Providers & Models",
  },
  {
    name: "Anthropic SDK",
    aliases: ["claude", "anthropic"],
    aspects: ["ai", "backend"],
    group: "Providers & Models",
  },
  {
    name: "Google Gemini",
    aliases: ["gemini", "genai"],
    aspects: ["ai", "backend"],
    group: "Providers & Models",
  },
  {
    name: "Vercel AI SDK",
    aliases: ["ai sdk"],
    aspects: ["ai", "frontend", "backend"],
    group: "Frameworks & Tooling",
  },
  {
    name: "LangChain",
    aliases: ["langgraph"],
    aspects: ["ai", "backend"],
    group: "Frameworks & Tooling",
  },
  {
    name: "LlamaIndex",
    aliases: [],
    aspects: ["ai", "backend"],
    group: "Frameworks & Tooling",
  },
  {
    name: "PyTorch",
    aliases: ["torch"],
    aspects: ["ai"],
    group: "ML & Vectors",
  },
  {
    name: "Hugging Face",
    aliases: ["transformers", "hf"],
    aspects: ["ai"],
    group: "ML & Vectors",
  },
  {
    name: "pgvector",
    aliases: ["vector"],
    aspects: ["ai", "database"],
    group: "ML & Vectors",
  },
  {
    name: "Pinecone",
    aliases: [],
    aspects: ["ai", "database"],
    group: "ML & Vectors",
  },
  {
    name: "Ollama",
    aliases: [],
    aspects: ["ai"],
    group: "Providers & Models",
  },

  // Auth & Security
  {
    name: "Better Auth",
    aliases: ["better-auth"],
    aspects: ["auth", "backend"],
    group: "Authentication",
  },
  {
    name: "Clerk",
    aliases: [],
    aspects: ["auth"],
    group: "Authentication",
  },
  {
    name: "Auth.js",
    aliases: ["nextauth", "next-auth"],
    aspects: ["auth"],
    group: "Authentication",
  },
  {
    name: "Auth0",
    aliases: [],
    aspects: ["auth"],
    group: "Authentication",
  },
  {
    name: "Lucia",
    aliases: [],
    aspects: ["auth"],
    group: "Authentication",
  },
  {
    name: "Firebase Auth",
    aliases: [],
    aspects: ["auth"],
    group: "Authentication",
  },

  // Payments
  {
    name: "Stripe",
    aliases: [],
    aspects: ["payments"],
    group: "Gateways",
  },
  {
    name: "Paystack",
    aliases: [],
    aspects: ["payments"],
    group: "Gateways",
  },
  {
    name: "Lemon Squeezy",
    aliases: ["lemonsqueezy"],
    aspects: ["payments"],
    group: "Gateways",
  },
  {
    name: "Polar",
    aliases: ["polar.sh"],
    aspects: ["payments"],
    group: "Gateways",
  },
  {
    name: "Flutterwave",
    aliases: [],
    aspects: ["payments"],
    group: "Gateways",
  },
  {
    name: "Paddle",
    aliases: [],
    aspects: ["payments"],
    group: "Gateways",
  },

  // Messaging & Email
  {
    name: "Resend",
    aliases: [],
    aspects: ["messaging"],
    group: "Email & Notifications",
  },
  {
    name: "Postmark",
    aliases: [],
    aspects: ["messaging"],
    group: "Email & Notifications",
  },
  {
    name: "SendGrid",
    aliases: [],
    aspects: ["messaging"],
    group: "Email & Notifications",
  },
  {
    name: "React Email",
    aliases: [],
    aspects: ["messaging"],
    group: "Email & Notifications",
  },
  {
    name: "Twilio",
    aliases: [],
    aspects: ["messaging"],
    group: "Email & Notifications",
  },
  {
    name: "Inngest",
    aliases: [],
    aspects: ["messaging", "backend"],
    group: "Queues & Workflows",
  },
  {
    name: "Trigger.dev",
    aliases: [],
    aspects: ["messaging", "backend"],
    group: "Queues & Workflows",
  },
  {
    name: "BullMQ",
    aliases: [],
    aspects: ["messaging", "backend"],
    group: "Queues & Workflows",
  },

  // Storage & Media
  {
    name: "Cloudflare R2",
    aliases: ["r2"],
    aspects: ["storage"],
    group: "Object Storage & Media",
  },
  {
    name: "AWS S3",
    aliases: ["s3"],
    aspects: ["storage"],
    group: "Object Storage & Media",
  },
  {
    name: "UploadThing",
    aliases: [],
    aspects: ["storage"],
    group: "Object Storage & Media",
  },
  {
    name: "Cloudinary",
    aliases: [],
    aspects: ["storage"],
    group: "Object Storage & Media",
  },
  {
    name: "Mux",
    aliases: [],
    aspects: ["storage"],
    group: "Object Storage & Media",
  },

  // Analytics & Monitoring
  {
    name: "Sentry",
    aliases: [],
    aspects: ["analytics"],
    group: "Observability",
  },
  {
    name: "PostHog",
    aliases: [],
    aspects: ["analytics"],
    group: "Product Analytics",
  },
  {
    name: "Plausible",
    aliases: [],
    aspects: ["analytics"],
    group: "Product Analytics",
  },
  {
    name: "Google Analytics",
    aliases: ["ga4"],
    aspects: ["analytics"],
    group: "Product Analytics",
  },
  {
    name: "Datadog",
    aliases: [],
    aspects: ["analytics"],
    group: "Observability",
  },
  {
    name: "OpenTelemetry",
    aliases: ["otel"],
    aspects: ["analytics", "infra"],
    group: "Observability",
  },

  // Testing & QA
  {
    name: "Vitest",
    aliases: [],
    aspects: ["testing"],
    group: "Unit & Integration",
  },
  {
    name: "Playwright",
    aliases: [],
    aspects: ["testing"],
    group: "E2E & Browser",
  },
  {
    name: "Jest",
    aliases: [],
    aspects: ["testing"],
    group: "Unit & Integration",
  },
  {
    name: "Cypress",
    aliases: [],
    aspects: ["testing"],
    group: "E2E & Browser",
  },
  {
    name: "Testing Library",
    aliases: ["rtl"],
    aspects: ["testing"],
    group: "Unit & Integration",
  },
  {
    name: "Pytest",
    aliases: [],
    aspects: ["testing"],
    group: "Unit & Integration",
  },

  // DevOps & CI/CD
  {
    name: "GitHub Actions",
    aliases: ["gha"],
    aspects: ["devops"],
    group: "CI/CD & IaC",
  },
  {
    name: "Terraform",
    aliases: ["tf"],
    aspects: ["devops", "infra"],
    group: "CI/CD & IaC",
  },
  {
    name: "Turborepo",
    aliases: ["turbo"],
    aspects: ["devops"],
    group: "Monorepo & Build",
  },
  {
    name: "pnpm",
    aliases: [],
    aspects: ["devops"],
    group: "Monorepo & Build",
  },
  {
    name: "Nginx",
    aliases: [],
    aspects: ["devops", "infra"],
    group: "Proxy & Edge",
  },

  // Desktop
  {
    name: "Electron",
    aliases: [],
    aspects: ["desktop"],
    group: "Frameworks",
  },
  {
    name: "Tauri",
    aliases: [],
    aspects: ["desktop"],
    group: "Frameworks",
  },
  {
    name: "SwiftUI",
    aliases: [],
    aspects: ["desktop"],
    group: "Frameworks",
  },

  // CMS & Content
  {
    name: "Sanity",
    aliases: [],
    aspects: ["cms"],
    group: "Headless CMS",
  },
  {
    name: "Contentful",
    aliases: [],
    aspects: ["cms"],
    group: "Headless CMS",
  },
  {
    name: "Strapi",
    aliases: [],
    aspects: ["cms"],
    group: "Headless CMS",
  },
  {
    name: "Payload CMS",
    aliases: ["payload"],
    aspects: ["cms"],
    group: "Headless CMS",
  },
  {
    name: "MDX",
    aliases: [],
    aspects: ["cms"],
    group: "Content Tooling",
  },

  // Web3 & Blockchain
  {
    name: "ethers.js",
    aliases: ["ethers"],
    aspects: ["web3"],
    group: "Libraries",
  },
  {
    name: "viem",
    aliases: [],
    aspects: ["web3"],
    group: "Libraries",
  },
  {
    name: "wagmi",
    aliases: [],
    aspects: ["web3"],
    group: "Libraries",
  },
  {
    name: "Hardhat",
    aliases: [],
    aspects: ["web3"],
    group: "Tooling",
  },
  {
    name: "Foundry",
    aliases: ["forge"],
    aspects: ["web3"],
    group: "Tooling",
  },

  // Other / Shared Validation & Tooling
  {
    name: "Zod",
    aliases: [],
    aspects: ["other", "backend", "frontend"],
    group: "Libraries",
  },
  {
    name: "Biome",
    aliases: [],
    aspects: ["other", "devops"],
    group: "Tooling",
  },
  {
    name: "ESLint",
    aliases: [],
    aspects: ["other", "devops"],
    group: "Tooling",
  },
  {
    name: "Prettier",
    aliases: [],
    aspects: ["other", "devops"],
    group: "Tooling",
  },
];

const BUILTIN_KEY_BY_LOWER = new Map<string, BuiltInTechStackCategory>();
for (const key of TECH_STACK_CATEGORIES) {
  BUILTIN_KEY_BY_LOWER.set(key.toLowerCase(), key);
  BUILTIN_KEY_BY_LOWER.set(TECH_STACK_CATEGORY_LABELS[key].toLowerCase(), key);
}

/**
 * Legacy flat suggestion map preserved for compatibility; derived from `TECH_CATALOG`.
 */
export const TECH_STACK_SUGGESTIONS: Record<
  BuiltInTechStackCategory,
  readonly string[]
> = TECH_STACK_CATEGORIES.reduce(
  (acc, aspect) => {
    acc[aspect] = Array.from(
      new Set(
        TECH_CATALOG.filter((item) => item.aspects.includes(aspect)).map(
          (item) => item.name,
        ),
      ),
    );
    return acc;
  },
  {} as Record<BuiltInTechStackCategory, readonly string[]>,
);

export interface TechStackItem {
  name: string;
  category: TechStackCategory;
}

export const MAX_TECH_STACK_ITEMS = 80;
export const MAX_TECH_NAME_LENGTH = 48;
export const MAX_TECH_CATEGORY_LENGTH = 40;

export function isBuiltInTechStackCategory(
  value: string,
): value is BuiltInTechStackCategory {
  return (TECH_STACK_CATEGORIES as readonly string[]).includes(value);
}

export function isTechStackCategory(value: unknown): value is TechStackCategory {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= MAX_TECH_CATEGORY_LENGTH
  );
}

/**
 * Normalizes a built-in aspect key/label or custom category name.
 * Runs Secret Guard on custom category names so no secrets can be stored in category labels.
 */
export function normalizeTechCategory(
  raw: unknown,
): { ok: true; category: TechStackCategory } | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, category: "other" };
  }

  if (typeof raw !== "string") {
    return {
      ok: false,
      error: "Technology category must be a non-empty string.",
    };
  }

  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (!cleaned) {
    return { ok: true, category: "other" };
  }

  const builtInMatch = BUILTIN_KEY_BY_LOWER.get(cleaned.toLowerCase());
  if (builtInMatch) {
    return { ok: true, category: builtInMatch };
  }

  if (cleaned.length > MAX_TECH_CATEGORY_LENGTH) {
    return {
      ok: false,
      error: `Category "${cleaned.slice(0, 20)}..." must be ${MAX_TECH_CATEGORY_LENGTH} characters or less.`,
    };
  }

  const secretCheck = inspectForSecrets(cleaned);
  if (secretCheck.blocked) {
    return {
      ok: false,
      error: `Secret detected in category "${cleaned}": ${secretCheck.reason}. Remove any tokens or keys.`,
    };
  }

  return { ok: true, category: cleaned };
}

export function getTechStackCategoryLabel(category: string): string {
  const canonical = BUILTIN_KEY_BY_LOWER.get(category.trim().toLowerCase());
  if (canonical) {
    return TECH_STACK_CATEGORY_LABELS[canonical];
  }
  return category.trim() || "Other";
}

/**
 * Searches `TECH_CATALOG` with prefix, alias, and word-boundary ranking plus active aspect affinity.
 */
export function searchTechCatalog(
  rawQuery: string,
  activeCategory: string,
  existingNamesLower: ReadonlySet<string> = new Set(),
  limit = 8,
): TechCatalogEntry[] {
  const needle = rawQuery.trim().toLowerCase();
  if (!needle) {
    return [];
  }

  const normalizedActive =
    BUILTIN_KEY_BY_LOWER.get(activeCategory.trim().toLowerCase()) ??
    activeCategory.trim().toLowerCase();

  const scored: Array<{
    entry: TechCatalogEntry;
    score: number;
    index: number;
  }> = [];

  for (let i = 0; i < TECH_CATALOG.length; i += 1) {
    const entry = TECH_CATALOG[i]!;
    const lowerName = entry.name.toLowerCase();
    if (existingNamesLower.has(lowerName)) {
      continue;
    }

    const candidates = [
      lowerName,
      ...(entry.aliases ?? []).map((a) => a.toLowerCase()),
    ];

    let baseScore = Number.POSITIVE_INFINITY;
    for (let c = 0; c < candidates.length; c += 1) {
      const candidate = candidates[c]!;
      const isPrimary = c === 0;
      if (candidate === needle) {
        baseScore = Math.min(baseScore, isPrimary ? 0 : 1);
      } else if (candidate.startsWith(needle)) {
        baseScore = Math.min(baseScore, isPrimary ? 10 : 15);
      } else {
        const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        if (new RegExp(`(^|[\\s.\\-/])${escaped}`).test(candidate)) {
          baseScore = Math.min(baseScore, isPrimary ? 25 : 30);
        } else if (candidate.includes(needle)) {
          baseScore = Math.min(baseScore, isPrimary ? 40 : 48);
        }
      }
    }

    if (!Number.isFinite(baseScore)) {
      continue;
    }

    const aspectMatches = (entry.aspects as readonly string[]).includes(
      normalizedActive,
    );
    const totalScore = baseScore + (aspectMatches ? 0 : 6);
    scored.push({ entry, score: totalScore, index: i });
  }

  scored.sort((a, b) => {
    if (a.score !== b.score) {
      return a.score - b.score;
    }
    return a.index - b.index;
  });

  // Deduplicate by entry.name (some tools appear once cleanly)
  const out: TechCatalogEntry[] = [];
  const seenNames = new Set<string>();
  for (const item of scored) {
    const key = item.entry.name.toLowerCase();
    if (seenNames.has(key)) continue;
    seenNames.add(key);
    out.push(item.entry);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Returns cohesive sub-grouped quick picks for an aspect tab so users see frameworks,
 * styling, languages, and deployment together in context instead of hunting across flat tabs.
 */
export function getGroupedQuickPicksForAspect(
  category: string,
): Array<{ group: string; items: string[] }> {
  const canonical = BUILTIN_KEY_BY_LOWER.get(category.trim().toLowerCase());
  if (!canonical) {
    return [];
  }

  const groupOrder: string[] = [];
  const buckets = new Map<string, string[]>();

  for (const entry of TECH_CATALOG) {
    if (!entry.aspects.includes(canonical)) continue;
    const list = buckets.get(entry.group);
    if (!list) {
      groupOrder.push(entry.group);
      buckets.set(entry.group, [entry.name]);
    } else if (!list.includes(entry.name)) {
      list.push(entry.name);
    }
  }

  return groupOrder.map((group) => ({
    group,
    items: (buckets.get(group) ?? []).slice(0, 12),
  }));
}

/**
 * Validates and normalizes an array of per-layer technology tags.
 * Supports built-in aspects and custom categories while enforcing length limits,
 * case-insensitive deduplication, and Secret Guard checks on both names and custom categories.
 */
export function validateTechStack(
  raw: unknown,
): { ok: true; data: TechStackItem[] } | { ok: false; error: string } {
  if (raw === undefined || raw === null) {
    return { ok: true, data: [] };
  }

  if (!Array.isArray(raw)) {
    return {
      ok: false,
      error: "techStack must be an array of { name, category } items.",
    };
  }

  if (raw.length > MAX_TECH_STACK_ITEMS) {
    return {
      ok: false,
      error: `A project can track at most ${MAX_TECH_STACK_ITEMS} technologies.`,
    };
  }

  const seen = new Set<string>();
  const normalized: TechStackItem[] = [];

  for (let i = 0; i < raw.length; i += 1) {
    const entry = raw[i];
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      return {
        ok: false,
        error: `techStack[${i}] must be an object with name and category.`,
      };
    }

    const record = entry as Record<string, unknown>;
    const rawName = typeof record.name === "string" ? record.name.trim() : "";
    if (!rawName) {
      return {
        ok: false,
        error: `techStack[${i}].name cannot be empty.`,
      };
    }

    if (rawName.length > MAX_TECH_NAME_LENGTH) {
      return {
        ok: false,
        error: `Technology name "${rawName.slice(0, 20)}..." must be ${MAX_TECH_NAME_LENGTH} characters or less.`,
      };
    }

    const secretCheck = inspectForSecrets(rawName);
    if (secretCheck.blocked) {
      return {
        ok: false,
        error: `Secret detected in technology tag "${rawName}": ${secretCheck.reason}. Remove any tokens or keys.`,
      };
    }

    const catResult = normalizeTechCategory(record.category);
    if (!catResult.ok) {
      return catResult;
    }

    const dedupeKey = `${catResult.category.toLowerCase()}::${rawName.toLowerCase()}`;
    if (seen.has(dedupeKey)) {
      continue;
    }
    seen.add(dedupeKey);

    normalized.push({
      name: rawName,
      category: catResult.category,
    });
  }

  return { ok: true, data: normalized };
}

/**
 * Safely coerces stored `jsonb` techStack values into typed `TechStackItem[]`.
 */
export function coerceTechStackRows(raw: unknown): TechStackItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  const items: TechStackItem[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const record = entry as Record<string, unknown>;
    const name = typeof record.name === "string" ? record.name.trim() : "";
    if (!name) continue;

    let category: TechStackCategory = "other";
    if (typeof record.category === "string" && record.category.trim()) {
      const cleaned = record.category.trim().replace(/\s+/g, " ");
      const builtIn = BUILTIN_KEY_BY_LOWER.get(cleaned.toLowerCase());
      if (builtIn) {
        category = builtIn;
      } else if (cleaned.length <= MAX_TECH_CATEGORY_LENGTH) {
        category = cleaned;
      }
    }

    const key = `${category.toLowerCase()}::${name.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({ name, category });
  }
  return items;
}

export function groupTechStackByCategory(items: TechStackItem[]): Array<{
  category: TechStackCategory;
  label: string;
  items: TechStackItem[];
}> {
  const builtInBuckets = new Map<BuiltInTechStackCategory, TechStackItem[]>();
  for (const cat of TECH_STACK_CATEGORIES) {
    builtInBuckets.set(cat, []);
  }

  const customBuckets = new Map<
    string,
    { category: string; label: string; items: TechStackItem[] }
  >();

  for (const item of items) {
    const canonical = BUILTIN_KEY_BY_LOWER.get(item.category.toLowerCase());
    if (canonical) {
      builtInBuckets.get(canonical)?.push({
        name: item.name,
        category: canonical,
      });
      continue;
    }

    const customKey = item.category.trim().toLowerCase();
    const existingCustom = customBuckets.get(customKey);
    if (existingCustom) {
      existingCustom.items.push(item);
    } else {
      const cleanLabel = item.category.trim() || "Other";
      customBuckets.set(customKey, {
        category: cleanLabel,
        label: cleanLabel,
        items: [item],
      });
    }
  }

  const builtInGroups = TECH_STACK_CATEGORIES.map((category) => ({
    category,
    label: TECH_STACK_CATEGORY_LABELS[category],
    items: builtInBuckets.get(category) ?? [],
  })).filter((group) => group.items.length > 0);

  const customGroups = Array.from(customBuckets.values()).sort((a, b) =>
    a.label.localeCompare(b.label),
  );

  return [...builtInGroups, ...customGroups];
}

export function formatTechStackSummary(items: TechStackItem[]): string {
  return items.map((item) => item.name).join(", ");
}
