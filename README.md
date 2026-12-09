# Vibe Sheet Garden

Build a clean, modern, and practical web application named **VibeSheet** designed for teaching a Vibe Coding course through interactive lesson sheets imported as standalone HTML files.

### 1. Strict Project Architecture (3 Files Only — No Over-Engineering)

Keep the codebase simple, lightweight, and easy to understand and maintain using **only three files**:

- `index.html`: Semantic structure, RTL/LTR-ready layout, modals/dialogs, and clean containers.

- `styles.css`: Complete visual design system, layout, animations, responsive rules, and presentation mode styling.

- `app.js`: Hierarchical tree state management, file import/replacement/deletion, search, navigation, presentation mode toggle, and safe sandboxed rendering of imported HTML sheets.

Do NOT introduce complex build pipelines, heavy frameworks, or over-complicated state layers unless strictly needed to run smoothly in the browser.

### 2. Core Technical Concept (Importing & Rendering Standalone HTML Sheets)

- The user does NOT write code inside the app to create a lesson. Instead, the user generates a standalone HTML lesson sheet externally (with its own colors, typography, diagrams, and CSS/JS animations), saves it as an `.html` file, and imports it into VibeSheet.

- When a user selects a topic/sheet in the sidebar, render the imported HTML sheet inside a **sandboxed `<iframe>`** (`sandbox="allow-scripts allow-same-origin"` or appropriate safe attributes) inside the main stage so its custom styles, layouts, diagrams, and animations run reliably without breaking or colliding with VibeSheet's own UI styles.

- Support both **importing an `.html` file from disk** (`<input type="file" accept=".html,text/html">`) and persisting the tree + imported HTML sheets in `localStorage` (with a safe fallback if storage quota is approached, plus an optional JSON backup/restore action in settings if helpful without cluttering).

### 3. Hierarchical Sidebar & Flexible Editing

- Build a **collapsible, movable/resizable-feeling sidebar** (clean toggle button to collapse/expand smoothly, plus an option to dock left/right or keep clean RTL Arabic by default with easy direction clarity).

- Support a **multi-level topic tree** with clear depth control (Main Topic -> Subtopic -> Nested Subtopic, supporting up to 3 levels cleanly so the tree stays readable and structured).

- Allow full inline or quick-action management on any node:

  - Add a new Main Topic.

  - Add a Subtopic inside a Main Topic, and add a Nested Subtopic inside a Subtopic.

  - Rename any Main Topic, Subtopic, or Nested Subtopic cleanly.

  - Delete a topic/node (with clear confirmation if it has subtopics or an attached sheet).

  - Import an `.html` sheet onto a topic, **replace** an existing sheet with a new `.html` file, or **remove/detach** the sheet easily.

### 4. Practical Course & Teaching Features

- **Presentation / Teaching Mode (وضع العرض والشرح):** One-click toggle that hides editing controls, management buttons, and visual clutter so the instructor and students focus purely on the topic tree and the active lesson sheet.

- **Quick Search (البحث السريع):** Instant search bar filtering topics and subtopics in real time and jumping directly to the matching lesson sheet.

- **Previous / Next Sheet Navigation (أزرار التنقل بين الأوراق):** Clear "Previous" and "Next" buttons to step sequentially through available lesson sheets across the course tree.

- **Clean Settings Drawer/Modal (الإعدادات):** Practical settings such as:

  - Toggling Presentation Mode or auto-collapsing sidebar on open.

  - Adjusting the sheet stage width/padding or background tone behind the imported sheet.

  - Resetting demo data or clearing all stored lessons safely (with confirmation).

### 5. Distinct, Editorial & Modern Visual Direction (Anti-AI-Cliché)

Design **VibeSheet** with an intentional, refined, tactile workspace aesthetic—**avoid generic AI purple-blue gradients, neon glow clichés, or cookie-cutter SaaS cards**:

- Use a **warm editorial studio / architectural notebook** palette: e.g., soft warm alabaster/stone surfaces (`#F7F5F0` / `#EFECE6`), crisp paper-white sheet stage (`#FFFFFF`), deep charcoal/ink typography (`#18181B`), subtle hairline borders (`#E4E0D8`), and a distinctive, warm terracotta or deep forest-emerald accent (`#C2410C` or `#0F766E`) used purposefully for active states and primary actions.

- Pair clean Arabic-friendly typography with crisp UI hierarchy, subtle depth, smooth micro-transitions (`cubic-bezier`), generous spacing, and high legibility during live teaching/screen-sharing.

- Include **2–3 sample topics in the tree on first load** (with a clear sample HTML lesson sheet already loaded so the user immediately sees how VibeSheet works upon opening, while being able to edit, replace, or delete them effortlessly).

Make sure every button, label, tooltip, and sample content is written in clear, natural **Arabic (`lang="ar" dir="rtl"`)**, with clean, well-commented code across `index.html`, `styles.css`, and `app.js`.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://vibe-sheet-garden.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/d6d703dc-ca56-4182-bbfc-7e81637d29ec).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
