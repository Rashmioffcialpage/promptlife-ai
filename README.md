# PromptLife AI

**Responsible prompt literacy for student success**

PromptLife AI is an academic productivity platform designed to help students, professors, and researchers create effective prompts, organize academic work, and use artificial intelligence responsibly.

The platform helps users turn everyday questions about assignments, studying, research, and career preparation into structured, context-aware prompts.

**[Live Website](https://promptlife-ai.vercel.app/)** · **[Product Walkthrough](https://promptlife-ai.vercel.app/demo)** · **[LIU AI Innovation Challenge Pitch Deck](https://docs.google.com/presentation/d/1OJazDUWPdDqVck50dmsfBNa6lpzPhlR0w-J1V7KcBKw/edit?usp=drivesdk)**

---

## Overview

PromptLife AI bridges the gap between academic learning and effective AI usage. Instead of providing direct answers, the platform guides users through a structured process to create better prompts while encouraging independent thinking, academic integrity, and responsible AI adoption.

<details>
<summary>View the PromptLife AI project flyer</summary>

<img width="550" alt="PromptLife AI student productivity flyer" src="https://github.com/user-attachments/assets/6607159f-46c8-4702-bee6-b06fe2996b8f" />

</details>

## How It Works

1. **Describe the situation.** Explain what you are working on in your own words.
2. **Add missing context.** Answer focused questions about your goals, requirements, deadlines, and preferred output.
3. **Review the prompt.** Edit, listen to, or copy the structured prompt.
4. **Choose an AI assistant.** Continue with ChatGPT, Gemini, Claude, Perplexity, or Copilot.
5. **Verify the response.** Review claims, validate sources, and follow your institution's AI-use policies.

The current prompt builder uses rule-based logic and does not require an external AI API key.

## Features

| Feature | Description |
| --- | --- |
| Guided Prompt Builder | Create structured prompts through focused follow-up questions. |
| Academic Dashboard | Manage academic activities and review saved work. |
| Assignment Workspace | Organize assignments, requirements, and responsible AI usage. |
| Course Workspaces | Manage coursework, research, and career preparation. |
| Prompt Library | Explore and reuse academic prompt templates. |
| Prompt History | Save, revisit, and organize previously created prompts. |
| Learning Progress | Track prompt-building activity and learning progress. |
| User Profiles | Personalized workspaces for students, professors, and researchers. |
| Campus Connect | Explore the academic community. |
| Document Uploads | Upload PDF, DOCX, TXT, Markdown, and CSV files up to 4 MB. |
| Multilingual Support | Generate prompts in English, Spanish, French, and Hindi. |
| Accessibility | Simple-language mode and browser-based text-to-speech. |
| Responsible AI | Verification reminders and academic integrity guidance. |

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Next.js, TypeScript |
| Styling | Tailwind CSS |
| Backend | Next.js App Router and API Routes |
| Database | PostgreSQL |
| Database Platform | Supabase |
| Object Storage | Supabase Storage |
| Database ORM | Drizzle ORM |
| Authentication | Custom email and password authentication |
| Validation | Zod |
| Accessibility | Browser Web Speech API |
| Deployment | Vercel |
| Version Control | Git and GitHub |
| Package Manager | pnpm |

## System Architecture

```mermaid
flowchart TD
    A[Students, Professors and Researchers] --> B[PromptLife AI Interface]
    B --> C[Next.js Application]
    C --> D[Server-Side API Routes]
    D --> E[Authentication and Sessions]
    D --> F[Prompt Builder]
    D --> G[Academic Workspaces]
    E --> H[(PostgreSQL)]
    G --> H
    D --> I[Supabase Storage]
    F --> J[Structured Prompt]
    J --> K[External AI Assistants]
```

## Project Structure

```text
promptlife-ai/
├── app/
│   ├── account/
│   ├── api/
│   ├── assignments/
│   ├── challenge/
│   ├── classmates/
│   ├── dashboard/
│   ├── demo/
│   ├── profile/
│   └── page.tsx
├── components/
├── db/
├── drizzle-postgres/
├── lib/
├── public/
├── scripts/
├── package.json
└── README.md
```

## Getting Started

### 1. Prerequisites

- Node.js 22.13 or newer
- pnpm 11.25.0
- Git
- Supabase account

### 2. Clone the repository

```bash
git clone https://github.com/Rashmioffcialpage/promptlife-ai.git
cd promptlife-ai
```

### 3. Install dependencies

```bash
pnpm install --frozen-lockfile
```

### 4. Configure environment variables

Create a `.env.local` file in the project root.

```env
DATABASE_URL=your_postgresql_connection_string
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_server_side_secret_key
```

Use a separate development database when testing locally.

Never commit environment files, database passwords, or secret API keys to GitHub.

### 5. Configure the database

Create a Supabase project and apply the PostgreSQL migrations located in:

```text
drizzle-postgres/
```

Apply the SQL migrations in numerical order using the Supabase SQL Editor.

Configure a private storage bucket named `documents` with a 4 MB file-size limit.

Restrict database access to authorized server-side connections and enable appropriate database security policies.

### 6. Start the development server

```bash
pnpm dev
```

Open:

http://localhost:3000

## Development Commands

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm exec tsc --noEmit` | Check TypeScript |
| `pnpm db:generate` | Generate database migrations |

## Deployment

PromptLife AI is deployed on Vercel with Supabase providing PostgreSQL database services and document storage.

The production application is available at:

**https://promptlife-ai.vercel.app/**

The application operates independently of its original hosting environment.

## Responsible AI and Academic Integrity

PromptLife AI is designed to support learning rather than replace independent academic work.

Users are encouraged to:

- Follow institutional AI-use policies.
- Verify AI-generated claims and citations.
- Protect confidential and sensitive information.
- Disclose AI usage when required.
- Maintain responsibility for their final academic work.

## Future Development

- Improved mobile responsiveness and navigation
- Progressive Web App support
- Production Google authentication
- Expanded academic collaboration tools
- Advanced prompt evaluation
- Personalized learning recommendations
- University integrations

## Academic Project

Developed for the **Long Island University AI Innovation Challenge**.

PromptLife AI explores how structured prompt literacy and responsible AI practices can improve the academic experience for students, professors, and researchers.

## Author

**Rashmi Thimmaraju**

M.S. in Artificial Intelligence  
Long Island University, Brooklyn, New York

[LinkedIn](https://www.linkedin.com/in/rashmi71269/) · [GitHub](https://github.com/Rashmioffcialpage)

---

**PromptLife AI — Learn smarter. Prompt better. Use AI responsibly.**
