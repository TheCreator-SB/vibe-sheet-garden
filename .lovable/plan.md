# VibeSheet — Arabic lesson-sheet workspace

## Approach
The whole app lives in three plain files: `index.html`, `styles.css`, `app.js`, placed in `public/` so they're served as-is with no framework code. The project's home page simply opens VibeSheet full-screen, so the preview shows it right away.

## Layout (RTL, Arabic)
```text
+---------------------------------------------------------------+
| VibeSheet   [بحث سريع.....]   [◀ السابق][التالي ▶] [عرض][⚙]   |
+-------------------------------+-------------------------------+
|  Sheet stage (sandboxed iframe, paper-white)  | Sidebar tree   |
|                                               | + موضوع رئيسي  |
|                                               | ▸ موضوع        |
|                                               |   ▸ فرعي       |
|                                               |     • متداخل   |
+-----------------------------------------------+---------------+
```
- Sidebar: collapse/expand toggle, drag handle to resize, dock right (default) or left.
- Tree up to 3 levels. Per node quick actions (menu): add child, rename inline, import sheet, replace sheet, remove sheet, delete (confirmation when it has children or a sheet).
- Icon marks nodes that have a sheet; active node in accent color.

## Features
- Import `.html` from disk; render in `<iframe sandbox="allow-scripts">` via `srcdoc` so sheet styles/scripts never clash with the app.
- Quick search filters the tree live (keeps ancestors visible); Enter opens the first match with a sheet.
- Previous / Next walk all sheet-bearing nodes in tree order; keyboard arrows too.
- Presentation mode: hides all edit controls and clutter; Esc exits.
- Settings drawer: presentation mode, auto-collapse sidebar on open, stage width (narrow/medium/full), stage padding, background tone behind the sheet, sidebar side, export/import JSON backup, reset demo data, clear everything (both confirmed).
- Persistence in browser storage; on quota error, show a clear Arabic warning and suggest JSON backup.
- First load: 3 sample topics with nested subtopics and 2 polished sample Arabic lesson sheets (e.g. "ما هو Vibe Coding؟" with an animated diagram, "كتابة الأوامر الجيدة").

## Visual direction
Warm editorial notebook: alabaster/stone surfaces, ink text, hairline borders, terracotta accent `#C2410C` for active and primary actions. Arabic typeface IBM Plex Sans Arabic, soft cubic-bezier transitions, large legible type for screen sharing, styled dialogs and toasts (no browser alerts).

## Technical details
- Files: `public/index.html`, `public/styles.css`, `public/app.js` (vanilla JS, commented). Home route `/` redirects to `/index.html`... served via a full-viewport iframe or redirect to the static file.
- State: `{ nodes: [{id, title, sheetHtml?, children: []}], settings }` saved under one storage key; sheets stored inline.
- Sandbox without `allow-same-origin` so imported scripts can't read app storage.
