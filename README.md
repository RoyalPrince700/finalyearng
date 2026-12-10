# FinalYearNG

An AI workspace for Nigerian final year students. Find a topic, draft Chapters
1–5 in the structure supervisors expect, build and analyse the questionnaire,
then export the finished document.

**Live app:** [www.finalyearng.com](https://www.finalyearng.com)

## 🚀 What the platform does

- **Topic discovery** — a curated catalogue by field, department and university, plus AI topic generation from your department, domain and keywords
- **Five-chapter editor** — Chapters 1–5, each with its own AI thread, quick-edit prompts and autosave
- **Nine preliminary pages** — title page, certification, declaration, dedication, acknowledgements, abstract, table of contents, list of tables, list of figures
- **Import and export** — upload `.txt`, `.md` or `.docx` into a chapter, split one Word file into the whole project, download the page or project as DOCX
- **Questionnaire and survey** — generate a questionnaire from your Chapter 1 objectives, publish a public link, collect responses
- **Analysis for Chapter 4** — descriptives, Cronbach's alpha, hypothesis tests and regression on survey responses or an imported CSV
- **FYN platform guide** — an in-app helper that answers "how do I…" questions from a searchable help database (no AI call, free and instant)
- **Accounts** — email/password and Google sign-in, email confirmation, password reset, profile and theme settings
- **Admin dashboard** — users, AI usage, topic generator stats, a ready-to-post social copy bank and FYN analytics
- **Responsive UI** — the workspace, editor and analysis pages work on phones, where most students will use it

## 🧭 The workspace sidebar — what each section is for

Everything a signed-in student needs lives in the left sidebar. Each item is a
job to finish, not a page to browse.

### New chat (`/chat`) — start here
A fresh AI thread for your project. Ask for topics, an outline, a chapter, an
abstract, or a rewrite of a paragraph you paste in.

**Do this:** open it, name your department and topic idea in the first message,
and ask for five topics at once. The sidebar keeps every thread you save.

### Edit project (`/edit-project`) — the document itself
Chapter tabs 1–5 plus the nine preliminary pages. Every tab has its own AI
thread and quick-edit chips ("Sharpen problem statement", "Justify sample
size", "Fix grammar"), the text saves as you type, and the composer holds
**Upload** (one `.txt`, `.md` or `.docx` into this chapter), **Import full
project** (split a single Word file into chapters and preliminary pages) and
**Download** (DOCX of the page on screen; preliminary downloads include every
saved page).

**Do this:** open Chapter 1, generate it, then run one quick-edit chip before
you touch Chapter 2. Download the chapter and send it to your supervisor.

### Project info — the details that personalise everything
A modal for the project topic, your name, supervisor, university, faculty and
department, with a **Generate topic** shortcut. Chapters, preliminary pages and
the questionnaire all read these values.

**Do this:** fill it in once at the start. Your title page and certification
page will not look like yours until you do.

### Ask FYN — the guide that never sleeps
A searchable help bot for "how do I…" questions about the platform. It matches
your question to a written guide (topics, chapters, questionnaires, downloads,
account problems), works when the AI provider is down and spends no tokens.
Vote **Yes / No** on an answer so the guides improve.

**Do this:** before you ask the AI why something failed, ask FYN. It answers in
one step and shows the exact page to open.

### Questionnaire (`/questionnaire`) — collect real data
Builds a survey from your Chapter 1 objectives (creating Chapter 1 first if it
is missing), then publishes it, copies the public link and counts responses.
Draft → Published → responses, on one card.

**Do this:** publish it in week one and share the link on WhatsApp. An analysis
is only as good as the responses you collect.

### Analysis (`/analysis`) — the numbers for Chapter 4
Descriptives (mean, SD, decision against the criterion), Cronbach's alpha, and
hypothesis tests — chi-square, Pearson, t-test, ANOVA with Tukey, simple and
multiple regression — on questionnaire responses or on a CSV imported from
Excel/SPSS. **Copy analysis summary** puts the write-up on your clipboard for
Chapter 4.

**Do this:** generate the questionnaire, collect responses, run the test your
hypothesis needs, then paste the summary into Chapter 4 and explain what it
means in your own words.

### Settings (`/settings`) — account and appearance
Edit name, university, faculty and department, change your password, switch
between light/dark/system theme, and delete the account.

**Do this:** complete your profile here if you skipped the Project info prompt.
AI features stay locked until your email is confirmed.

### Conversations list (bottom of the sidebar)
Every saved thread, with rename and delete. It is your project history.

**Do this:** rename threads by chapter ("Chapter 2 — the gap") so the right one
is easy to find a month later.

## 🌐 The public site (no sign-in needed)

These pages do the convincing before a student creates an account.

- **Topic catalogue** (`/final-year-project-topics`) — search topics, departments and faculties; each topic carries a summary and why it fits. **Do this:** search your department before you invent a topic.
- **Universities and department topics** (`/universities`, `/project-topics/...`) — pick your school, then your department, and land on topics that match it.
- **How it works, features, prompt examples** (`/how-it-works`, `/features`, `/prompt-examples`) — the workflow and ready-made prompts. **Do this:** copy one prompt and paste it into Ask FYN or the chat when you are stuck.
- **Blog and academic integrity** (`/blog`, `/academic-integrity`) — chapter-by-chapter writing guides and the rules on using AI responsibly. **Do this:** read the Chapter 1 post before drafting.
- **Public questionnaire** (`/s/:slug`) — the shareable survey a respondent fills without an account. **Do this:** send this link, not the dashboard link, to your respondents.

## 📣 Admin → Social (the copy bank)

`/admin` → **Social** holds the marketing copy you paste into each app, so no
one rewrites it from scratch at post time:

- **One card per campaign**, in posting order: *Launch post* (start here), then
  *Topic generator*, *Chapters 1–5*, *Questionnaire and analysis* and
  *Free for now*.
- Clicking a campaign opens **five versions** — X (Twitter), WhatsApp, Facebook,
  Instagram and TikTok — each written for that app rather than truncated from one
  paragraph.
- Every version has a **Copy** button, a live character count against the
  platform limit, a "how to post it" note and a media suggestion. **Copy all
  versions** grabs the whole campaign with platform headings.
- Copy lives in `frontend/src/constants/socialPosts.js`; platform limits and
  labels live in the same file. Edit there, not in the component.

**Do this:** open *Launch post*, copy the WhatsApp version, and post it before
anything else. The remaining campaigns only work once people know the product
exists.

## 🏗️ Tech Stack

### Backend
- **Node.js** + **Express.js** — API server
- **MongoDB** + **Mongoose** — database and ODM
- **JWT** + **bcryptjs** — sessions and password hashing
- **Google sign-in** — authorization code exchanged and the ID token verified server-side
- **Nodemailer** (Mailtrap SMTP) — confirmation and password-reset email
- **Jest** — unit tests for the AI flow, quotas, surveys and analysis

### Frontend
- **React 18** + **Vite** — app
- **TailwindCSS** — styling
- **React Router** — routing, including the nested `/edit-project/*` editor
- **TipTap** — rich text editor
- **Recharts** — analysis charts
- **docx** — client-side DOCX downloads (`jsPDF` is installed, but PDF export is currently disabled in the UI)
- **react-icons** (Lucide set) — icons
- **Remotion** — brand films and social cuts

### AI
- **Gemini Flash** — primary model, single 18s attempt
- **DeepSeek Flash** — one fallback attempt when Gemini fails or times out
- **Per-user quota** — 50,000 tokens per rolling 24 hours, shared by chapters, edits and chat
- **Request logging** — every provider call is stored with tokens and status for the admin dashboard

## 📁 Project Structure

```
finalyearng/
├── frontend/                        # React + Vite app
│   └── src/
│       ├── api/                     # axios clients (auth, projects, conversations, surveys, analysis, help)
│       ├── components/              # ChatUI, Sidebar, survey cards, modals, layouts
│       │   └── edit-project/        # editor panel, chapter chat, toolbar, document tabs
│       ├── constants/               # site copy, chapter metadata, quick-edit prompt chips
│       ├── context/                 # auth, theme, notifications, sign-in prompt
│       ├── hooks/                   # chapter and preliminary page editors
│       ├── pages/                   # marketing pages + authenticated workspace pages
│       ├── routes/                  # route guards
│       └── utils/                   # downloads, parsing, quota errors, formatting
├── backend/                         # Express API
│   ├── config/                      # MongoDB connection
│   ├── controllers/                 # auth, project, ai, survey, analysis, help, admin, contact
│   ├── data/                        # FYN help articles
│   ├── middleware/                  # auth, AI request guard
│   ├── models/                      # User, Project, SavedContent, Conversation, Survey,
│   │                                # SurveyResponse, Dataset, HelpArticle, AI logs
│   ├── routes/                      # /api/* routers
│   ├── scripts/                     # help seeding, AI stats, saved-content normalisation
│   ├── services/                    # AI providers, chapter/preliminary flows, survey,
│   │                                # analysis, CSV import, quotas, search
│   └── server.js
├── api/                             # Vercel serverless entry
├── remotion/                        # BrandIntro, ProductDemo, LaunchFilm, LaunchPost, ChapterStack
└── vercel.json
```

### Motion design (`remotion/`)

Brand films, product demos and social cuts are generated from React components,
sharing the app's palette, fonts and logo geometry.

```bash
npm run motion:install        # once
npm run motion:studio         # open Remotion Studio
npm run motion:render -- LaunchFilm out/LaunchFilm.mp4
```

The headline piece is `LaunchFilm` — a 42s launch film structured from published
breakdowns of OpenAI, Google and Anthropic launch videos (see
`remotion/src/compositions/launch-film/RESEARCH.md`).

See `remotion/README.md` for the composition list, sizes and render recipes.

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- A Gemini API key (primary model) and optionally a DeepSeek API key (fallback)
- Mailtrap (or any SMTP) credentials if you want confirmation/reset email to work
- A Google OAuth client if you want Google sign-in

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `backend/.env` (there is no committed template — never commit real keys):
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/finalyearng
   JWT_SECRET=replace_with_a_long_random_string
   CLIENT_URL=http://localhost:5173
   APP_URL=http://localhost:5173

   GEMINI_API_KEY=your_gemini_key
   DEEPSEEK_API_KEY=your_deepseek_key

   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret

   MAILTRAP_HOST=sandbox.smtp.mailtrap.io
   MAILTRAP_PORT=2525
   MAILTRAP_USER=your_smtp_user
   MAILTRAP_PASS=your_smtp_password
   MAIL_FROM=noreply@yourdomain.com
   MAIL_FROM_NAME=FinalYearNG
   ADMIN_MAIL=your_admin_email
   ```

4. Start the server:
   ```bash
   npm run dev
   ```

5. Seed the FYN help guides (run once, or after editing `data/helpArticles.js`):
   ```bash
   npm run help:seed
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
   If `VITE_API_URL` is missing the client falls back to `http://localhost:5000/api`.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173) in your browser

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` — create an account and send the confirmation email
- `POST /api/auth/login` — email/password login
- `POST /api/auth/google` — Google sign-in (authorization code in, JWT out)
- `GET /api/auth/google/client-id` — public client ID for the Google button
- `POST /api/auth/confirm-email` — confirm an email token
- `POST /api/auth/resend-confirmation` — resend the confirmation email (protected)
- `POST /api/auth/forgot-password` / `POST /api/auth/reset-password` — password reset
- `GET /api/auth/me` — current user (protected)
- `PUT /api/auth/profile` — update name, university, faculty, department (protected, email must be confirmed)
- `PUT /api/auth/password` — change password (protected, email must be confirmed)
- `DELETE /api/auth/account` — delete the account (protected)
- `GET /api/auth/users`, `PUT /api/auth/users/:id/role`, `DELETE /api/auth/users/:id` — admin user management

### Projects
- `GET /api/project` / `POST /api/project` — list and create projects (protected, confirmed email)
- `GET /api/project/:id` / `PUT /api/project/:id` / `DELETE /api/project/:id` — project CRUD
- `POST /api/project/:id/save` — save a draft
- `POST /api/project/:id/chapters` — import one chapter
- `POST /api/project/:id/import-project` — split an uploaded Word document into chapters and preliminary pages
- `POST /api/project/:id/sync-saved-content` — rebuild saved content from the project
- `GET` / `PUT` / `DELETE /api/project/:id/preliminary/:key` — read, save and clear a preliminary page

### Conversations
- `GET /api/conversations` / `POST /api/conversations` — list and create threads
- `GET /api/conversations/stats` — thread and message counts
- `GET` / `PUT` / `DELETE /api/conversations/:id` — read, rename, delete
- `POST /api/conversations/:id/messages` — append a message

### AI Services
- `POST /api/ai/topics` — generate project topics
- `POST /api/ai/topics/gap` — fill gaps in a topic list
- `POST /api/ai/topics/bank` — serve the curated topic bank
- `POST /api/ai/outline` — outline Chapters 1–5
- `POST /api/ai/generate` — generate a chapter
- `POST /api/ai/preliminary` — generate a preliminary page
- `POST /api/ai/revise` — edit an existing chapter and return only the replacements
- `POST /api/ai/chat` — chat about a project
- `POST /api/ai/chat/topic-generation` — chat while generating topics
- `GET /api/ai/models` — available models

### Questionnaires and Analysis
- `POST /api/surveys/generate/:projectId` — build a questionnaire from Chapter 1 (creates Chapter 1 if missing)
- `GET /api/surveys/project/:projectId` — questionnaires and response counts for a project
- `PATCH /api/surveys/:id/publish` / `PATCH /api/surveys/:id/unpublish` — open or close the public link
- `GET /api/surveys/public/:slug` / `POST /api/surveys/public/:slug/submit` — public survey (no auth)
- `GET /api/surveys/:id/results` / `GET /api/surveys/:id/responses` — results and raw responses
- `GET /api/analysis/survey/:surveyId` — analysis report for a questionnaire
- `POST /api/analysis/project/:projectId/import` — import a CSV dataset
- `GET /api/analysis/dataset/:datasetId` — analysis report for an imported dataset
- `PUT /api/analysis/survey/:id/hypotheses` (and the dataset equivalent) — save the chosen tests

### FYN Platform Guide
- `GET /api/help/articles` — list every help guide, grouped by category
- `GET /api/help/articles/:slug` — one guide with related links
- `GET /api/help/suggestions` — starter questions and categories for the popup
- `POST /api/help/ask` — ask a platform question; returns the best matching guide plus a `questionId`
- `POST /api/help/feedback` — save the "Was this helpful?" vote (`{ questionId, helpful: true|false }`)
- `GET /api/help/analytics` — most asked questions, helpful votes and guide coverage (admin only)
- `GET /api/help/questions` — raw questions students asked FYN (admin only)

### Admin
- `GET /api/admin/ai-usage` — tokens and requests per provider
- `GET /api/admin/topic-generator` — topic generator usage
- `GET /api/project/all` — every project (admin only)

## 🤖 FYN Help Database

The FYN helper is not an LLM. It retrieves answers from MongoDB so it is free,
instant and works when the AI provider is down.

1. Guides live in `backend/data/helpArticles.js` (one entry per user goal).
2. On boot the server upserts every guide into the `HelpArticle` collection.
3. To push content edits immediately, run `npm run help:seed` from `backend/`.
4. Students' questions are logged in `HelpQuestion`; unanswered ones are the
   backlog for new guides and can be reviewed by an admin.

### Feedback and admin analytics

- Every FYN answer renders a **Was this helpful? Yes / No** pair. The vote is
  stored on the logged `HelpQuestion` (`helpful`, `feedbackAt`), so a vote can be
  changed later and is attributed to the exact answer it scored.
- `/admin` → **FYN help** tab shows questions asked, answer rate, helpful votes,
  the most asked questions (grouped by wording), which guides get requested,
  a daily volume chart, recent votes, and a list of questions FYN could not
  answer so new guides can be written for them.


## 🤖 AI Integration

All model calls go through one service, `backend/services/aiService.js`.

### Providers and fallback
- **Gemini Flash** is the primary model. It gets a single 18-second attempt with
  zero retries, so a slow or rate-limited Gemini fails fast.
- **DeepSeek Flash** is tried once when Gemini fails, with a 60-second timeout
  and thinking disabled.
- Every call is logged in `AiRequestLog` with provider, tokens and status, which
  feeds the admin AI usage charts.

### Task types
Chapters, chapter edits, preliminary pages, outlines, topic generation and chat
each get their own token limits and prompts. Chapter edits return JSON
replacements rather than a whole new chapter, so your formatting survives.

### Quota
Each user gets a shared token budget (50,000 tokens per rolling 24 hours). The
limit covers chapters, edits, outlines, questionnaires and chat turns together.

### System prompts
Every AI interaction carries academic writing guidelines for Nigerian
universities: formal academic English, APA-style references, original writing,
Nigerian context, and the five-chapter structure.

### Adding or switching a provider
Provider code is isolated in `aiService.js`:
1. Add the call function (endpoint, auth, request/response mapping).
2. Add it to the fallback chain in `generateWithFallback`.
3. Keep the task-type limits and quota checks in place.

## 📝 Development Notes

### Implemented
- ✅ JWT and Google authentication, email confirmation, password reset
- ✅ Project CRUD, project info, chapter and preliminary page persistence
- ✅ AI topic generation, outlines, chapter drafting, chapter edits and chat
- ✅ DOCX export (client) — PDF export is implemented in `downloadUtils` but disabled in the UI
- ✅ Upload a chapter, import/split a whole Word document
- ✅ Questionnaire generation, publishing, public responses and results
- ✅ Analysis: descriptives, Cronbach's alpha, chi-square, Pearson, t-test,
  ANOVA with Tukey, simple and multiple regression, CSV import
- ✅ FYN help database, feedback votes and admin analytics
- ✅ Admin dashboard for users, AI usage and topic generator stats
- ✅ Responsive workspace, dark/light/system themes

### Known gaps
- [ ] Re-enable PDF export (the helper exists; the button is commented out)
- [ ] Streaming AI responses (answers currently arrive whole)
- [ ] Project sharing / supervisor read-only links
- [ ] Content moderation pass over generated text
- [ ] Full test coverage of the controllers (services are covered)
- [ ] Billing — everything is free while pricing is decided

## 🚀 Deployment

### Backend Deployment
1. Set the production environment variables (same names as `backend/.env`)
2. Use a production MongoDB instance (MongoDB Atlas)
3. Restrict CORS to the production `CLIENT_URL`
4. Run behind a process manager (PM2) or use the Vercel serverless entry in `api/`
5. Run `npm run help:seed` once so FYN has its guides

### Frontend Deployment
1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Serve `dist/`, or deploy through Vercel (the root `vercel.json` handles SPA
   rewrites and `/api/*` routing)
3. Set `VITE_API_URL` to the production API base

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT — see `package.json` for the license declaration. No LICENSE file is
currently committed.

## 📞 Support

For questions or support, open an issue on GitHub, use **Ask FYN** inside the
app, or contact the development team.

---

**FinalYearNG** — from topic to submission, in one workspace. 🎓🤖
