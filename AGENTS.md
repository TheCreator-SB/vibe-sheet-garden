<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- VibeSheet lives only in `public/vibesheet/{index.html,styles.css,app.js}` (vanilla JS, no build step); `src/routes/index.tsx` just frames it full-screen. Why: the user requires a 3-file, framework-free codebase.
- Imported lesson sheets render via iframe `srcdoc` with `sandbox` lacking `allow-same-origin`. Why: sheet scripts must not read the app's localStorage.
- Sheet import, replacement, and editing share the HTML code dialog; the file picker is reserved for JSON backups. Why: one editor keeps raw sheet code and preview updates consistent.
- Persist workspace mutations synchronously through the shared save function; never overwrite stored data on startup after a read failure. Why: reloads must retain committed work and storage errors must remain visible.
- Speaker notes are stored as `node.notes` in the workspace tree and never injected into sheet `srcdoc`. Why: notes must stay private to the presenter.
