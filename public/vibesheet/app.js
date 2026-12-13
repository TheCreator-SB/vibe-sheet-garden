/* =========================================================
   VibeSheet — منطق التطبيق
   شجرة مواضيع (3 مستويات)، استيراد أوراق HTML، بحث، تنقل،
   وضع العرض، وإعدادات — كل ذلك محفوظ في localStorage.
   ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEY = "vibesheet.v1";
  const MAX_DEPTH = 3; // رئيسي ← فرعي ← متداخل
  const $ = (id) => document.getElementById(id);

  /* ---------- أوراق تجريبية ---------- */
  const SAMPLE_INTRO = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>
body{margin:0;font-family:system-ui,"Segoe UI",Tahoma,sans-serif;background:#0F172A;color:#F1F5F9;min-height:100vh;display:flex;align-items:center;justify-content:center}
.wrap{max-width:820px;padding:48px}
.tag{display:inline-block;padding:4px 12px;border:1px solid #F59E0B;color:#F59E0B;border-radius:99px;font-size:13px}
h1{font-size:52px;margin:16px 0 8px;line-height:1.15}
p{font-size:20px;color:#CBD5E1;line-height:1.8}
.flow{display:flex;gap:14px;align-items:center;margin-top:36px;flex-wrap:wrap}
.step{background:#1E293B;border:1px solid #334155;border-radius:14px;padding:18px 22px;opacity:0;animation:in .6s forwards}
.step b{display:block;color:#F59E0B;font-size:14px}
.arrow{color:#64748B;font-size:22px;opacity:0;animation:in .6s forwards}
.step:nth-child(1){animation-delay:.2s}.arrow:nth-child(2){animation-delay:.5s}.step:nth-child(3){animation-delay:.7s}
.arrow:nth-child(4){animation-delay:1s}.step:nth-child(5){animation-delay:1.2s}
@keyframes in{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
button{margin-top:32px;background:#F59E0B;color:#0F172A;border:0;padding:10px 20px;border-radius:10px;font-weight:700;cursor:pointer;font-size:16px}
</style></head><body><div class="wrap">
<span class="tag">الدرس الأول</span>
<h1>ما هو الـ Vibe Coding؟</h1>
<p>أسلوب جديد في بناء البرمجيات: تصف ما تريده بلغتك الطبيعية، ويتولى الذكاء الاصطناعي كتابة الكود، بينما تركّز أنت على الفكرة والتجربة والتحسين.</p>
<div class="flow">
<div class="step"><b>١</b>تصف الفكرة</div><span class="arrow">←</span>
<div class="step"><b>٢</b>يكتب الذكاء الاصطناعي الكود</div><span class="arrow">←</span>
<div class="step"><b>٣</b>تجرّب وتحسّن</div>
</div>
<button onclick="this.textContent='🎉 أحسنت! هذه ورقة HTML مستقلة تعمل داخل VibeSheet'">جرّب التفاعل</button>
</div></body></html>`;

  const SAMPLE_PROMPTS = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>
body{margin:0;font-family:Georgia,"Times New Roman",serif;background:#FFFBF2;color:#292524;padding:56px}
h1{font-size:44px;margin:0 0 6px;border-bottom:3px solid #166534;display:inline-block;padding-bottom:6px}
.sub{color:#78716C;font-size:18px;margin-bottom:36px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px}
.card{border-radius:12px;padding:24px;font-size:17px;line-height:1.9}
.bad{background:#FEE2E2;border-inline-start:5px solid #B91C1C}
.good{background:#DCFCE7;border-inline-start:5px solid #166534}
.card h3{margin:0 0 8px;font-family:system-ui,sans-serif}
code{background:rgba(0,0,0,.06);padding:2px 6px;border-radius:5px;font-family:monospace}
ol{font-size:18px;line-height:2.1;margin-top:36px}
</style></head><body>
<h1>كتابة الأوامر الجيدة</h1>
<div class="sub">الفرق بين أمر غامض وأمر واضح هو الفرق بين نتيجة عشوائية ونتيجة دقيقة.</div>
<div class="grid">
<div class="card bad"><h3>✗ أمر غامض</h3><code>اعمل لي موقع</code></div>
<div class="card good"><h3>✓ أمر واضح</h3><code>أنشئ صفحة هبوط لمقهى في الرياض، فيها قائمة مشروبات وزر حجز، بألوان دافئة وخط عربي واضح.</code></div>
</div>
<ol><li>حدّد <b>الهدف</b>: ماذا يجب أن يحقق الناتج؟</li><li>صِف <b>الجمهور</b>: لمن هذا المنتج؟</li><li>اذكر <b>التفاصيل</b>: الألوان، المحتوى، الأزرار.</li><li>اطلب <b>خطوة واحدة</b> في كل مرة، ثم حسّن.</li></ol>
</body></html>`;

  let seq = 0;
  const uid = () => Date.now().toString(36) + (seq++).toString(36) + Math.random().toString(36).slice(2, 6);
  const node = (title, children = [], sheet = null, sheetName = null) => ({ id: uid(), title, sheet, sheetName, open: true, children });

  function demoTree() {
    return [
      node("مقدمة الدورة", [
        node("ما هو الـ Vibe Coding؟", [], SAMPLE_INTRO, "intro.html"),
        node("الأدوات التي سنستخدمها"),
      ]),
      node("أساسيات الأوامر", [
        node("كتابة الأوامر الجيدة", [node("أمثلة عملية", [], SAMPLE_PROMPTS, "prompts.html")]),
      ]),
      node("المشروع الأول", [node("التخطيط"), node("البناء والتحسين")]),
    ];
  }

  const DEFAULT_SETTINGS = { present: false, autoCollapse: false, side: "start", width: "medium", padding: 24, tone: "stone", sidebarW: 300, collapsed: false };

  /* ---------- الحالة ---------- */
  let loadWarning = "";
  let hasSavedWorkspace = false;
  let autosaveTimer;
  let state = load();
  let query = "";
  let editorTarget = null; // معرّف الموضوع الذي نحرر ورقته
  let editorMode = "add";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        hasSavedWorkspace = true;
        const s = JSON.parse(raw);
        if (Array.isArray(s.tree)) return { tree: s.tree, activeId: s.activeId || null, settings: { ...DEFAULT_SETTINGS, ...s.settings } };
        throw new Error("Invalid workspace");
      }
    } catch (e) {
      // لا نستبدل مساحة عمل محفوظة أو غير متاحة ببيانات تجريبية.
      loadWarning = "تعذّرت قراءة مساحة العمل المحفوظة. لم نستبدل بياناتك. تحقق من سماح المتصفح بالتخزين أو استعد نسخة احتياطية.";
      return { tree: [], activeId: null, settings: { ...DEFAULT_SETTINGS } };
    }
    const tree = demoTree();
    return { tree, activeId: tree[0].children[0].id, settings: { ...DEFAULT_SETTINGS } };
  }

  function showSaveStatus(message, failed = false) {
    clearTimeout(autosaveTimer);
    const badge = $("autosaveStatus");
    badge.textContent = message; badge.hidden = false;
    badge.classList.toggle("error", failed);
    if (!failed) autosaveTimer = setTimeout(() => { badge.hidden = true; }, 2500);
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      updateStorageInfo();
      showSaveStatus("تم الحفظ تلقائياً");
      return true;
    } catch (e) {
      const message = e?.name === "QuotaExceededError" || e?.name === "NS_ERROR_DOM_QUOTA_REACHED"
        ? "لم تُحفظ التغييرات: مساحة التخزين ممتلئة. صدّر نسخة احتياطية واحذف بعض الأوراق."
        : "لم تُحفظ التغييرات: تعذّر الوصول إلى تخزين المتصفح. اسمح بالتخزين وصدّر نسخة احتياطية قبل إغلاق الصفحة.";
      const badge = $("autosaveStatus");
      const alreadyWarned = badge.classList.contains("error") && badge.title === message;
      badge.title = message;
      showSaveStatus("تعذّر الحفظ التلقائي", true);
      if (!alreadyWarned) toast(message, "warn");
      return false;
    }
  }

  /* ---------- أدوات الشجرة ---------- */
  function find(id, list = state.tree, parent = null, depth = 0) {
    for (const n of list) {
      if (n.id === id) return { node: n, parent, list, depth };
      const r = find(id, n.children, n, depth + 1);
      if (r) return r;
    }
    return null;
  }
  function flatten(list = state.tree, out = []) {
    for (const n of list) { out.push(n); flatten(n.children, out); }
    return out;
  }
  const sheetNodes = () => flatten().filter((n) => n.sheet);
  function pathTo(id) {
    const path = [];
    (function walk(list) {
      for (const n of list) {
        path.push(n);
        if (n.id === id || walk(n.children)) return true;
        path.pop();
      }
      return false;
    })(state.tree);
    return path;
  }
  const countDesc = (n) => n.children.reduce((a, c) => a + 1 + countDesc(c), 0);
  const hasSheetDesc = (n) => !!n.sheet || n.children.some(hasSheetDesc);

  /* ---------- البحث ---------- */
  const norm = (s) => s.toLowerCase().replace(/[\u064B-\u0652]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
  function matches(n) { return !query || norm(n.title).includes(norm(query)); }
  function visible(n) { return matches(n) || n.children.some(visible); }
  function highlight(text) {
    const el = document.createElement("span");
    if (!query) { el.textContent = text; return el; }
    const i = norm(text).indexOf(norm(query));
    if (i < 0) { el.textContent = text; return el; }
    el.append(text.slice(0, i));
    const m = document.createElement("mark"); m.textContent = text.slice(i, i + query.length);
    el.append(m, text.slice(i + query.length));
    el.className = "match";
    return el;
  }

  /* ---------- رسم الشجرة ---------- */
  function renderTree() {
    const root = $("tree");
    root.innerHTML = "";
    const build = (list, depth, ul) => {
      for (const n of list) {
        if (!visible(n)) continue;
        const li = document.createElement("li");
        li.className = "depth-" + depth;
        li.setAttribute("role", "treeitem");
        const row = document.createElement("div");
        row.className = "node-row" + (n.id === state.activeId ? " active" : "");
        row.dataset.id = n.id;
        row.title = n.title;

        const caret = document.createElement("button");
        const open = n.open || !!query;
        caret.className = "caret" + (n.children.length ? (open ? " open" : "") : " leaf");
        caret.textContent = "◀";
        caret.setAttribute("aria-label", open ? "طي" : "توسيع");
        caret.onclick = (e) => { e.stopPropagation(); n.open = !n.open; save(); renderTree(); };

        const title = document.createElement("span");
        title.className = "node-title";
        title.append(highlight(n.title));

        row.append(caret, title);
        if (n.sheet) { const d = document.createElement("span"); d.className = "sheet-dot"; d.title = "تحتوي ورقة درس"; row.append(d); }
        if (n.notes) { const nm = document.createElement("span"); nm.className = "note-mark"; nm.textContent = "✎"; nm.title = "يوجد شرح محفوظ"; row.append(nm); }

        const more = document.createElement("button");
        more.className = "node-more"; more.textContent = "⋯"; more.title = "إجراءات";
        more.setAttribute("aria-label", "إجراءات " + n.title);
        more.onclick = (e) => { e.stopPropagation(); openMenu(n.id, more); };
        row.append(more);

        row.onclick = () => select(n.id);
        row.ondblclick = (e) => { if (!document.body.classList.contains("present")) { e.preventDefault(); startRename(n.id); } };
        li.append(row);

        if (n.children.length && open) {
          const sub = document.createElement("ul");
          sub.setAttribute("role", "group");
          build(n.children, depth + 1, sub);
          li.append(sub);
        }
        ul.append(li);
      }
    };
    build(state.tree, 0, root);
    $("emptyTree").hidden = root.children.length > 0;
    if (!state.tree.length && !query) { $("emptyTree").hidden = false; $("emptyTree").textContent = "الشجرة فارغة. أضف موضوعاً رئيسياً للبدء."; }
    else $("emptyTree").textContent = "لا توجد نتائج مطابقة.";
  }

  /* ---------- المنصة ---------- */
  function renderStage() {
    const hit = state.activeId && find(state.activeId);
    const n = hit && hit.node;
    const frame = $("sheetFrame");
    const crumbs = $("crumbs"); crumbs.innerHTML = "";
    const acts = $("stageActions"); acts.innerHTML = "";
    $("editSheetBtn").hidden = !n?.sheet;

    if (!n) {
      frame.hidden = true; frame.removeAttribute("srcdoc"); $("placeholder").hidden = false;
      $("phTitle").textContent = "اختر موضوعاً من الشريط الجانبي";
      $("phText").textContent = "كل موضوع يمكن أن يحمل ورقة درس تضيفها بلصق كود HTML.";
      $("phImport").hidden = true;
    } else {
      pathTo(n.id).forEach((p, i, arr) => {
        if (i) crumbs.append("  ‹  ");
        if (i === arr.length - 1) { const b = document.createElement("b"); b.textContent = p.title; crumbs.append(b); }
        else crumbs.append(p.title);
      });
      if (n.sheet) {
        if (frame.dataset.for !== n.id || frame.srcdoc !== n.sheet) {
          frame.srcdoc = n.sheet; frame.dataset.for = n.id;
          frame.style.animation = "none"; void frame.offsetWidth; frame.style.animation = "";
        }
        frame.hidden = false; $("placeholder").hidden = true;
        acts.append(mkBtn("استبدال الورقة", () => openSheetEditor(n.id)), mkBtn("إزالة الورقة", () => detachSheet(n.id), "danger"));
      } else {
        frame.hidden = true; frame.removeAttribute("srcdoc"); frame.dataset.for = "";
        $("placeholder").hidden = false;
        $("phTitle").textContent = n.title;
        $("phText").textContent = "لا توجد ورقة درس لهذا الموضوع بعد. أضف كود HTML للورقة.";
        $("phImport").hidden = false;
        acts.append(mkBtn("استيراد ورقة HTML", () => openSheetEditor(n.id), "primary"));
      }
    }
    // عدّاد وأزرار التنقل
    const list = sheetNodes();
    const idx = list.findIndex((x) => x.id === state.activeId);
    $("counter").textContent = list.length ? (idx >= 0 ? idx + 1 : "–") + " / " + list.length : "0 / 0";
    $("prevBtn").disabled = !list.length || idx === 0;
    $("nextBtn").disabled = !list.length || idx === list.length - 1;
  }

  function mkBtn(label, fn, cls) {
    const b = document.createElement("button");
    b.className = "btn small" + (cls ? " " + cls : ""); b.textContent = label; b.onclick = fn;
    return b;
  }

  function select(id) {
    state.activeId = id;
    // افتح كل الآباء ليظهر العنصر
    pathTo(id).slice(0, -1).forEach((p) => (p.open = true));
    const n = find(id)?.node;
    if (n?.sheet && state.settings.autoCollapse) setCollapsed(true);
    const saved = save(); renderTree(); renderStage();
    return saved;
  }

  function step(dir) {
    const list = sheetNodes();
    if (!list.length) return;
    let idx = list.findIndex((x) => x.id === state.activeId);
    if (idx < 0) {
      // موضوع بدون ورقة: ابحث عن أقرب ورقة حسب ترتيب الشجرة
      const all = flatten(); const pos = all.findIndex((x) => x.id === state.activeId);
      const pick = dir > 0 ? all.slice(pos + 1).find((x) => x.sheet) : all.slice(0, Math.max(pos, 0)).reverse().find((x) => x.sheet);
      if (pick) select(pick.id); else select(list[dir > 0 ? 0 : list.length - 1].id);
      return;
    }
    const next = list[idx + dir];
    if (next) select(next.id);
  }

  /* ---------- إدارة العقد ---------- */
  async function addNode(parentId) {
    let depth = 0, parent = null;
    if (parentId) { const h = find(parentId); parent = h.node; depth = h.depth + 1; }
    if (depth >= MAX_DEPTH) return toast("الحد الأقصى ثلاثة مستويات للحفاظ على وضوح الشجرة.");
    const label = depth === 0 ? "موضوع رئيسي جديد" : depth === 1 ? "موضوع فرعي جديد" : "موضوع متداخل جديد";
    const title = await ask({ title: label, text: parent ? "داخل: " + parent.title : "", input: "", okText: "إضافة" });
    if (!title || !title.trim()) return;
    const n = node(title.trim());
    if (parent) { parent.children.push(n); parent.open = true; } else state.tree.push(n);
    query = ""; $("search").value = "";
    if (select(n.id)) toast("تمت الإضافة");
  }

  function startRename(id) {
    const row = document.querySelector('.node-row[data-id="' + id + '"]');
    const n = find(id)?.node;
    if (!row || !n) return;
    const span = row.querySelector(".node-title");
    const input = document.createElement("input");
    input.className = "rename-input"; input.value = n.title; input.setAttribute("aria-label", "الاسم الجديد");
    span.replaceWith(input); input.focus(); input.select();
    let done = false;
    const finish = (commit) => {
      if (done) return; done = true;
      if (commit && input.value.trim()) { n.title = input.value.trim(); save(); }
      renderTree(); renderStage();
    };
    input.onkeydown = (e) => { if (e.key === "Enter") finish(true); if (e.key === "Escape") finish(false); e.stopPropagation(); };
    input.onblur = () => finish(true);
    input.onclick = (e) => e.stopPropagation();
  }

  async function deleteNode(id) {
    const h = find(id); if (!h) return;
    const n = h.node; const kids = countDesc(n);
    if (kids || hasSheetDesc(n)) {
      const parts = [];
      if (kids) parts.push(kids + " موضوع فرعي");
      if (hasSheetDesc(n)) parts.push("أوراق دروس مرفقة");
      const ok = await ask({ title: "حذف «" + n.title + "»؟", text: "سيُحذف معه: " + parts.join(" و") + ". لا يمكن التراجع.", okText: "حذف", danger: true });
      if (!ok) return;
    }
    h.list.splice(h.list.indexOf(n), 1);
    if (state.activeId && !find(state.activeId)) state.activeId = h.parent ? h.parent.id : null;
    const saved = save(); renderTree(); renderStage(); if (saved) toast("تم الحذف");
  }

  async function detachSheet(id) {
    const n = find(id)?.node; if (!n?.sheet) return;
    const ok = await ask({ title: "إزالة الورقة؟", text: "سيبقى الموضوع «" + n.title + "» في الشجرة دون ورقة.", okText: "إزالة", danger: true });
    if (!ok) return;
    n.sheet = null; n.sheetName = null;
    const saved = save(); renderTree(); renderStage(); if (saved) toast("تمت إزالة الورقة");
  }

  /* ---------- إضافة وتعديل كود HTML ---------- */
  function openSheetEditor(id, edit = false) {
    const n = find(id)?.node;
    if (!n || state.settings.present) return;
    editorTarget = id; editorMode = edit ? "edit" : "add";
    $("editorTitle").textContent = "إضافة / لصق كود ورقة HTML";
    $("editorTopic").textContent = n.title;
    $("sheetCode").value = edit ? n.sheet || "" : "";
    $("saveCode").textContent = edit ? "تم / حفظ التعديل" : "حفظ وعرض الورقة";
    $("editorError").hidden = true;
    $("sheetEditor").showModal(); $("sheetCode").focus();
  }
  function editorError(message) {
    $("editorError").textContent = message; $("editorError").hidden = false;
  }
  $("cancelEditor").onclick = () => $("sheetEditor").close();
  $("sheetEditor").addEventListener("close", () => { editorTarget = null; });
  $("clearCode").onclick = () => { $("sheetCode").value = ""; $("editorError").hidden = true; $("sheetCode").focus(); };
  $("sheetCode").oninput = () => { $("editorError").hidden = true; };
  $("pasteCode").onclick = async () => {
    const id = editorTarget;
    const before = $("sheetCode").value;
    try {
      const text = await navigator.clipboard.readText();
      if (!$("sheetEditor").open || editorTarget !== id || $("sheetCode").value !== before) return;
      $("sheetCode").value = text; $("editorError").hidden = true; $("sheetCode").focus();
    } catch (e) {
      if ($("sheetEditor").open && editorTarget === id) editorError("تعذّر الوصول إلى الحافظة. الصق الكود مباشرة في الحقل.");
    }
  };
  $("sheetEditorForm").onsubmit = (e) => {
    e.preventDefault();
    const id = editorTarget; const text = $("sheetCode").value;
    if (!text.trim()) { editorError("الصق كود الورقة قبل الحفظ."); $("sheetCode").focus(); return; }
    const n = find(id)?.node; if (!n) return;
    const old = { sheet: n.sheet, sheetName: n.sheetName };
    const oldActiveId = state.activeId;
    const editing = editorMode === "edit";
    n.sheet = text; n.sheetName = n.sheetName || "lesson.html";
    state.activeId = id;
    if (!save()) {
      Object.assign(n, old); state.activeId = oldActiveId;
      editorError("تعذّر حفظ الورقة في تخزين المتصفح. احتفظ بالكود وصدّر نسخة احتياطية."); return;
    }
    $("sheetEditor").close();
    if (editing) { renderTree(); renderStage(); } else select(id);
    toast(editing ? "تم حفظ تعديل الورقة" : "تم حفظ وعرض الورقة");
  };

  /* ---------- مذكرة الشرح الخاصة (لا تظهر أبداً داخل الورقة أو في وضع العرض) ---------- */
  let notesTarget = null;
  // عرض القراءة: # عنوان، - نقطة، ... أو (وقفة) سطر توقف
  function renderNotesRead(text) {
    const box = $("notesRead"); box.innerHTML = "";
    if (!text.trim()) { const p = document.createElement("p"); p.className = "notes-empty"; p.textContent = "لا يوجد شرح بعد. انتقل إلى وضع التعديل لإضافته."; box.append(p); return; }
    let ul = null;
    for (const raw of text.split(/\r?\n/)) {
      const line = raw.trim();
      if (/^[-•*]\s+/.test(line)) { if (!ul) { ul = document.createElement("ul"); box.append(ul); } const li = document.createElement("li"); li.textContent = line.replace(/^[-•*]\s+/, ""); ul.append(li); continue; }
      ul = null;
      if (!line) continue;
      let el;
      if (/^#{1,3}\s+/.test(line)) { el = document.createElement(line.startsWith("##") ? "h4" : "h3"); el.textContent = line.replace(/^#+\s+/, ""); }
      else if (/^(\.\.\.|…|\(وقفة\)|\[وقفة\])/.test(line)) { el = document.createElement("p"); el.className = "pause"; el.textContent = line; }
      else { el = document.createElement("p"); el.textContent = line; }
      el.dir = "auto"; box.append(el);
    }
  }
  function setNotesMode(mode) {
    const edit = mode === "edit";
    $("notesRead").hidden = edit; $("notesEdit").hidden = !edit;
    $("notesModeRead").classList.toggle("on", !edit); $("notesModeEdit").classList.toggle("on", edit);
    $("notesModeRead").setAttribute("aria-pressed", String(!edit)); $("notesModeEdit").setAttribute("aria-pressed", String(edit));
    if (edit) $("notesText").focus(); else renderNotesRead($("notesText").value);
  }
  function openNotes(id) {
    const n = find(id)?.node;
    if (!n || state.settings.present) return;
    notesTarget = id;
    $("notesTopic").textContent = n.title;
    $("notesText").value = n.notes || "";
    $("notesError").hidden = true;
    $("notesDialog").showModal();
    setNotesMode(n.notes ? "read" : "edit");
  }
  function commitNotes(text, msg) {
    const n = find(notesTarget)?.node; if (!n) return false;
    const old = n.notes;
    if (text.trim()) n.notes = text; else delete n.notes;
    if (!save()) { if (old === undefined) delete n.notes; else n.notes = old; $("notesError").textContent = "تعذّر حفظ الشرح في تخزين المتصفح. انسخ النص وصدّر نسخة احتياطية."; $("notesError").hidden = false; return false; }
    renderTree(); toast(msg); return true;
  }
  $("notesModeRead").onclick = () => setNotesMode("read");
  $("notesModeEdit").onclick = () => setNotesMode("edit");
  $("notesClose").onclick = () => $("notesDialog").close();
  $("notesDialog").addEventListener("close", () => { notesTarget = null; });
  $("notesText").oninput = () => { $("notesError").hidden = true; };
  $("notesSave").onclick = () => { if (commitNotes($("notesText").value, "تم حفظ الشرح")) setNotesMode("read"); };
  $("notesDelete").onclick = async () => {
    const id = notesTarget; const dlg = $("notesDialog");
    dlg.close();
    const yes = await ask({ title: "حذف الشرح؟", text: "سيُحذف نص الشرح لهذا الموضوع نهائياً.", okText: "حذف", danger: true });
    notesTarget = id;
    if (yes) { $("notesText").value = ""; commitNotes("", "تم حذف الشرح"); notesTarget = null; return; }
    dlg.showModal(); setNotesMode("read");
  };

  /* ---------- القائمة المنبثقة ---------- */
  function openMenu(id, anchor) {
    const h = find(id); if (!h) return;
    const n = h.node; const m = $("nodeMenu");
    m.innerHTML = "";
    const item = (label, fn, cls) => { const b = document.createElement("button"); b.textContent = label; if (cls) b.className = cls; b.setAttribute("role", "menuitem"); b.onclick = () => { closeMenu(); fn(); }; m.append(b); };
    if (h.depth < MAX_DEPTH - 1) item(h.depth === 0 ? "+ إضافة موضوع فرعي" : "+ إضافة موضوع متداخل", () => addNode(id));
    item("✎ إعادة التسمية", () => startRename(id));
    m.append(document.createElement("hr"));
    if (n.sheet) { item("⇄ استبدال الورقة", () => openSheetEditor(id)); item("⊘ إزالة الورقة", () => detachSheet(id)); }
    else item("⇪ استيراد ورقة HTML", () => openSheetEditor(id));
    item("📓 إظهار الشرح", () => openNotes(id));
    m.append(document.createElement("hr"));
    item("🗑 حذف الموضوع", () => deleteNode(id), "danger");
    m.hidden = false;
    const r = anchor.getBoundingClientRect();
    const w = m.offsetWidth, hgt = m.offsetHeight;
    m.style.top = Math.min(r.bottom + 4, innerHeight - hgt - 8) + "px";
    m.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
    m.querySelector("button")?.focus();
  }
  function closeMenu() { $("nodeMenu").hidden = true; }
  document.addEventListener("click", (e) => { if (!$("nodeMenu").contains(e.target)) closeMenu(); });

  /* ---------- نافذة الحوار (بديل alert/prompt) ---------- */
  function ask({ title, text = "", input = null, okText = "تأكيد", danger = false }) {
    const dlg = $("dialog");
    $("dlgTitle").textContent = title; $("dlgText").textContent = text; $("dlgText").hidden = !text;
    const inp = $("dlgInput"); inp.hidden = input === null; inp.value = input || "";
    const ok = $("dlgOk"); ok.textContent = okText; ok.className = "btn " + (danger ? "danger" : "primary");
    dlg.showModal();
    if (input !== null) inp.focus(); else ok.focus();
    return new Promise((resolve) => {
      dlg.addEventListener("close", () => {
        const yes = dlg.returnValue === "ok";
        resolve(yes ? (input !== null ? inp.value : true) : (input !== null ? null : false));
      }, { once: true });
    });
  }
  $("dlgInput").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("dialog").close("ok"); } });

  /* ---------- التنبيهات ---------- */
  function toast(msg, kind) {
    const t = document.createElement("div"); t.className = "toast" + (kind ? " " + kind : ""); t.textContent = msg;
    $("toasts").append(t); setTimeout(() => t.remove(), kind === "warn" ? 5000 : 2200);
  }

  /* ---------- الإعدادات ---------- */
  function applySettings() {
    const s = state.settings; const b = document.body;
    b.classList.toggle("present", s.present);
    $("presentBtn").classList.toggle("on", s.present);
    $("presentBtn").textContent = s.present ? "إنهاء العرض" : "وضع العرض";
    b.dataset.tone = s.tone; b.dataset.width = s.width;
    document.documentElement.style.setProperty("--stage-pad", s.padding + "px");
    document.documentElement.style.setProperty("--sidebar-w", s.sidebarW + "px");
    $("workspace").classList.toggle("side-end", s.side === "end");
    $("workspace").classList.toggle("collapsed", s.collapsed);
    $("setPresent").checked = s.present; $("setAutoCollapse").checked = s.autoCollapse;
    $("setSide").value = s.side; $("setWidth").value = s.width; $("setPadding").value = s.padding;
    document.querySelectorAll("#tones button").forEach((t) => t.classList.toggle("on", t.dataset.tone === s.tone));
  }
  function setSetting(k, v) { state.settings[k] = v; applySettings(); save(); }
  function setCollapsed(v) { setSetting("collapsed", v); }

  function updateStorageInfo() {
    try {
      const kb = Math.round((localStorage.getItem(STORAGE_KEY) || "").length * 2 / 1024);
      $("storageInfo").textContent = "المساحة المستخدمة تقريباً: " + kb + " ك.ب من نحو 5000 ك.ب · " + sheetNodes().length + " ورقة";
    } catch (e) { /* تجاهل */ }
  }

  function openDrawer(v) { $("drawer").classList.toggle("open", v); $("drawerBackdrop").classList.toggle("open", v); }

  $("settingsBtn").onclick = () => openDrawer(true);
  $("closeDrawer").onclick = () => openDrawer(false);
  $("drawerBackdrop").onclick = () => openDrawer(false);
  $("setPresent").onchange = (e) => setSetting("present", e.target.checked);
  $("setAutoCollapse").onchange = (e) => setSetting("autoCollapse", e.target.checked);
  $("setSide").onchange = (e) => setSetting("side", e.target.value);
  $("setWidth").onchange = (e) => setSetting("width", e.target.value);
  $("setPadding").oninput = (e) => setSetting("padding", +e.target.value);
  document.querySelectorAll("#tones button").forEach((t) => (t.onclick = () => setSetting("tone", t.dataset.tone)));

  // نسخة احتياطية
  $("exportBtn").onclick = () => {
    const blob = new Blob([JSON.stringify({ app: "VibeSheet", version: 1, tree: state.tree, settings: state.settings }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "vibesheet-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("تم تصدير النسخة الاحتياطية");
  };
  $("importBackupBtn").onclick = () => { $("backupInput").value = ""; $("backupInput").click(); };
  $("backupInput").onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (!Array.isArray(data.tree)) throw new Error();
      const ok = await ask({ title: "استعادة النسخة؟", text: "ستستبدل الشجرة الحالية بالكامل بمحتوى الملف.", okText: "استعادة", danger: true });
      if (!ok) return;
      state.tree = data.tree; state.settings = { ...DEFAULT_SETTINGS, ...data.settings }; state.activeId = sheetNodes()[0]?.id || null;
      const saved = save(); applySettings(); renderTree(); renderStage(); if (saved) toast("تمت الاستعادة");
    } catch (err) { toast("الملف غير صالح كنسخة احتياطية من VibeSheet", "warn"); }
  };
  $("resetDemo").onclick = async () => {
    if (!(await ask({ title: "إعادة البيانات التجريبية؟", text: "ستُحذف كل المواضيع والأوراق الحالية وتعود الأمثلة الأولى.", okText: "إعادة", danger: true }))) return;
    state.tree = demoTree(); state.activeId = state.tree[0].children[0].id; query = ""; $("search").value = "";
    const saved = save(); renderTree(); renderStage(); if (saved) toast("عادت البيانات التجريبية");
  };
  $("clearAll").onclick = async () => {
    if (!(await ask({ title: "حذف كل الدروس؟", text: "ستُحذف الشجرة كاملة مع كل الأوراق. ننصح بتصدير نسخة احتياطية أولاً.", okText: "حذف الكل", danger: true }))) return;
    state.tree = []; state.activeId = null;
    const saved = save(); renderTree(); renderStage(); if (saved) toast("تم حذف كل الدروس");
  };

  /* ---------- أزرار عامة ---------- */
  $("toggleSidebar").onclick = () => setCollapsed(!state.settings.collapsed);
  $("addRoot").onclick = () => addNode(null);
  $("prevBtn").onclick = () => step(-1);
  $("nextBtn").onclick = () => step(1);
  $("presentBtn").onclick = () => setSetting("present", !state.settings.present);
  $("exitPresent").onclick = () => setSetting("present", false);
  $("phImport").onclick = () => state.activeId && openSheetEditor(state.activeId);
  $("editSheetBtn").onclick = () => state.activeId && openSheetEditor(state.activeId, true);

  // البحث الفوري
  $("search").addEventListener("input", (e) => { query = e.target.value.trim(); renderTree(); });
  $("search").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const hit = flatten().find((n) => n.sheet && matches(n)) || flatten().find(matches);
      if (hit) select(hit.id);
    }
    if (e.key === "Escape") { e.target.value = ""; query = ""; renderTree(); e.target.blur(); }
  });

  // اختصارات لوحة المفاتيح (في RTL: السهم الأيسر = التالي)
  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || $("dialog").open || $("sheetEditor").open || $("notesDialog").open;
    if (e.key === "Escape") { closeMenu(); if ($("drawer").classList.contains("open")) openDrawer(false); else if (state.settings.present && !typing) setSetting("present", false); }
    if (typing) return;
    if (e.key === "ArrowLeft") step(1);
    if (e.key === "ArrowRight") step(-1);
    if (e.key === "/") { e.preventDefault(); if (state.settings.present) setSetting("present", false); $("search").focus(); }
  });

  // تغيير عرض الشريط الجانبي بالسحب
  $("resizer").addEventListener("pointerdown", (e) => {
    e.preventDefault();
    const ws = $("workspace"); ws.classList.add("resizing");
    const rect = ws.getBoundingClientRect();
    const sideRight = state.settings.side === "start"; // في RTL البداية = اليمين
    const move = (ev) => {
      const w = sideRight ? rect.right - ev.clientX : ev.clientX - rect.left;
      state.settings.sidebarW = Math.max(220, Math.min(520, Math.round(w)));
      document.documentElement.style.setProperty("--sidebar-w", state.settings.sidebarW + "px");
      save();
    };
    const up = () => { ws.classList.remove("resizing"); removeEventListener("pointermove", move); removeEventListener("pointerup", up); save(); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  });

  /* ---------- البدء ---------- */
  applySettings();
  renderTree();
  renderStage();
  if (loadWarning) { showSaveStatus("تعذّرت استعادة البيانات", true); toast(loadWarning, "warn"); }
  else if (!hasSavedWorkspace) save();
  else updateStorageInfo();
})();
