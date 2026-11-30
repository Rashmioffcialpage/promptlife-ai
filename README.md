# PromptLife AI

**Responsible prompt literacy for student success**

PromptLife AI helps students turn everyday questions about assignments, studying, research, and career preparation into clear prompts. Students describe what they’re working on, answer focused follow-up questions, and review the resulting prompt before using it with an AI assistant.

**[Open the live app](https://promptlife-ai.rashmithimmaraju14.chatgpt.site/)** · **[Watch the product walkthrough](https://promptlife-ai.rashmithimmaraju14.chatgpt.site/demo)** · **[View the LIU AI Innovation Challenge pitch deck](https://docs.google.com/presentation/d/1OJazDUWPdDqVck50dmsfBNa6lpzPhlR0w-J1V7KcBKw/edit?usp=drivesdk)**
## How it works

1. **Describe the situation.** Explain what you’re working on in your own words.
2. **Add missing context.** Answer focused questions about your goal, deadline, requirements, or preferred output.
3. **Review the prompt.** Edit it, listen to it, or copy it before continuing in ChatGPT, Gemini, Claude, Perplexity, or Copilot.
4. **Verify the response.** Check claims and citations against original sources and follow your course’s AI-use policy.

PromptLife uses rule-based logic to assemble prompts. The current prompt builder requires no AI API key. The external assistant generates a response after you submit the prompt there.

<details>
<summary>View the PromptLife AI project flyer</summary>

<img width="550" alt="PromptLife AI student productivity flyer" src="https://github.com/user-attachments/assets/6607159f-46c8-4702-bee6-b06fe2996b8f" />

</details>

## Features

| Area | What you can do |
| --- | --- |
| Prompt builder | Answer follow-up questions and review a recommended prompt before using it. |
| Assignment workspace | Record the course’s AI-use rules, plan your work, and keep a record of how you used AI. |
| Dashboard and history | Revisit recent prompts, save favorites, and track progress. |
| Workspaces and uploads | Organize course, research, and career work. Upload PDF, DOCX, TXT, Markdown, and CSV files. |
| Language and accessibility | Generate prompts in English, Spanish, French, or Hindi. Use simple-language mode or listen with browser text-to-speech. |
| Responsible use | Review verification reminders and check your work against assignment requirements. |

## Run locally

### 1. Install prerequisites and dependencies

You’ll need Git, Node.js 22.13 or newer, and pnpm 11.25.0. If `pnpm --version` already shows `11.25.0`, you can use your existing installation.

```bash
git clone https://github.com/Rashmioffcialpage/promptlife-ai.git
cd promptlife-ai
pnpm install --frozen-lockfile
```

You can open the folder in VS Code and run the remaining commands in its integrated terminal.

### 2. Initialize the local database

For a fresh local database, build the Cloudflare Worker and apply the five migrations in order. This sets up email accounts, prompt history, workspaces, and upload metadata. The migrations run against your local database.

```bash
pnpm exec vite build && (
  set -e
  for migration in drizzle/*.sql; do
    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js \
      d1 execute DB --local \
      --config dist/server/wrangler.json \
      --persist-to .wrangler/state \
      --file "$migration"
  done
)
```

The loop above is for Bash or Zsh. Local D1 and R2 data are stored under `.wrangler/`, which Git ignores.

### 3. Start the app

```bash
pnpm exec vite --host localhost --port 5173 --strictPort
```

Open [http://localhost:5173](http://localhost:5173). Choose **Sign in** to create a local email account or access an existing one. Keep the terminal running while you use the app. Press **Control+C** to stop it.

### Optional Google sign-in

1. In your Google OAuth web client, register `http://localhost:5173/api/auth/google/callback` as an authorized redirect URI.
2. Copy `.dev.vars.example` to `.dev.vars` and set the Google client ID and secret.
3. Generate a local session signing secret with `openssl rand -hex 32` and add it to `.dev.vars`.
4. Restart the development server.

To link Google to an existing PromptLife account, sign in with your password, then choose **Link Google account** in your profile. Use the same email address.

## Technology

| Layer | Tools |
| --- | --- |
| Interface | React 19, TypeScript, Tailwind CSS |
| Application and build | Next.js-compatible App Router through Vinext, Vite |
| Hosting and storage | Cloudflare Workers, D1, R2 |
| Database access | Drizzle ORM |
| Authentication | PromptLife email accounts and optional local Google OAuth |
| Text-to-speech | Browser Web Speech API |

## Project structure

```text
app/
  account/         Account dashboard and prompt history
  api/             Authentication, prompts, uploads, and workspace APIs
  assignments/     Assignment workspace
  challenge/       Prompt comparison activity
  demo/            Public product walkthrough
  page.tsx         Main entry point
components/        Shared interface and workspace components
db/                Database schema and access
drizzle/           Local D1 migrations
public/            PromptBot artwork, demo video, and other assets
scripts/           Development and build scripts
```

## Development commands

| Command | Purpose |
| --- | --- |
| `pnpm exec vite --host localhost --port 5173 --strictPort` | Start the local development server |
| `pnpm exec vite build` | Build the Cloudflare Worker |
| `pnpm lint` | Run lint checks |
| `pnpm db:generate` | Generate a migration after editing `db/schema.ts` |

## Troubleshooting

| Issue | What to check |
| --- | --- |
| Port 5173 is busy | Stop the existing server or try `--port 5174`. If you use Google sign-in, keep the app on the origin registered for OAuth. |
| Email authentication is unavailable | Confirm the database migrations completed, including `0004_daffy_lilandra.sql`, then restart Vite. |
| Uploads fail locally | Confirm you are running the Cloudflare-backed Vite app and `.wrangler/` is writable. |
| The Listen button has no sound | Check browser audio permissions and whether your device has a voice installed for the selected language. |

## Responsible use

Follow your instructor’s AI-use policy, verify claims and citations against original sources, and avoid uploading confidential or restricted material. You are responsible for your final work and for disclosing AI use when your course requires it.

## Author

**Rashmi Thimmaraju**  
M.S. in Artificial Intelligence, Long Island University, Brooklyn  
Developed for the LIU AI Innovation Challenge

[LinkedIn](https://www.linkedin.com/in/rashmi71269/) · [GitHub](https://github.com/Rashmioffcialpage)
