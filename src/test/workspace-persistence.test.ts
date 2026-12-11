import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const html = readFileSync("public/vibesheet/index.html", "utf8");
const script = readFileSync("public/vibesheet/app.js", "utf8");
const key = "vibesheet.v1";
const get = <T extends HTMLElement>(id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing ${id}`);
  return element as T;
};
const read = () => JSON.parse(localStorage.getItem(key) || "{}");
function boot() {
  document.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/, "").replace(/<\/html>\s*$/, "");
  for (const dialog of document.querySelectorAll("dialog")) {
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = (value = "") => {
      dialog.returnValue = value; dialog.open = false; dialog.dispatchEvent(new Event("close"));
    };
  }
  window.eval(script);
}
const confirm = async () => {
  get<HTMLDialogElement>("dialog").close("ok");
  await Promise.resolve();
};
function row(title: string) {
  const element = Array.from(document.querySelectorAll<HTMLElement>(".node-row")).find((r) => r.title === title);
  if (!element) throw new Error(`Missing topic ${title}`);
  return element;
}
function menu(title: string, action: string) {
  const more = row(title).querySelector<HTMLButtonElement>(".node-more");
  if (!more) throw new Error("Missing menu");
  more.click();
  const button = Array.from(get("nodeMenu").querySelectorAll("button")).find((b) => b.textContent?.includes(action));
  if (!button) throw new Error(`Missing action ${action}`);
  button.click();
}

describe("Immediate workspace persistence", () => {
  beforeEach(() => { vi.restoreAllMocks(); localStorage.clear(); boot(); });

  it("saves new topics and subtopics immediately", async () => {
    get("addRoot").click();
    get<HTMLInputElement>("dlgInput").value = "New topic";
    await confirm();
    expect(read().tree.at(-1).title).toBe("New topic");
    menu("New topic", "إضافة موضوع فرعي");
    get<HTMLInputElement>("dlgInput").value = "New child";
    await confirm();
    expect(read().tree.at(-1).children[0].title).toBe("New child");
    boot();
    expect(row("New child").classList.contains("active")).toBe(true);
  });

  it("saves inline renames immediately", () => {
    row("الأدوات التي سنستخدمها").dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    const input = document.querySelector<HTMLInputElement>(".rename-input");
    if (!input) throw new Error("Missing rename field");
    input.value = "Renamed topic";
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    expect(read().tree[0].children[1].title).toBe("Renamed topic");
    boot();
    expect(row("Renamed topic").title).toBe("Renamed topic");
  });

  it("saves topic deletion immediately", () => {
    menu("الأدوات التي سنستخدمها", "حذف الموضوع");
    expect(read().tree[0].children).toHaveLength(1);
    boot();
    expect(document.querySelector('[title="الأدوات التي سنستخدمها"]')).toBeNull();
  });

  it("saves replacement and detachment immediately", async () => {
    const title = "ما هو الـ Vibe Coding؟";
    menu(title, "استبدال الورقة");
    const source = "<html><body>Replacement</body></html>";
    get<HTMLTextAreaElement>("sheetCode").value = source;
    get("sheetEditorForm").dispatchEvent(new Event("submit", { cancelable: true }));
    expect(read().tree[0].children[0].sheet).toBe(source);
    boot();
    expect(get<HTMLIFrameElement>("sheetFrame").srcdoc).toBe(source);
    menu(title, "إزالة الورقة");
    await confirm();
    expect(read().tree[0].children[0].sheet).toBeNull();
    boot();
    expect(get<HTMLIFrameElement>("sheetFrame").hidden).toBe(true);
  });

  it.each([
    ["setSide", "side", "end"], ["setWidth", "width", "full"],
  ])("saves and restores setting %s immediately", (id, setting, value) => {
    get<HTMLSelectElement>(id).value = value;
    get(id).dispatchEvent(new Event("change"));
    expect(read().settings[setting]).toBe(value);
    boot();
    expect(get<HTMLSelectElement>(id).value).toBe(value);
  });

  it("saves and restores presentation mode, sidebar state, padding and tone", () => {
    get("presentBtn").click();
    get("toggleSidebar").click();
    get<HTMLInputElement>("setPadding").value = "40";
    get("setPadding").dispatchEvent(new Event("input"));
    const tone = document.querySelector<HTMLButtonElement>('#tones [data-tone="ink"]');
    if (!tone) throw new Error("Missing tone");
    tone.click();
    expect(read().settings).toMatchObject({ present: true, collapsed: true, padding: 40, tone: "ink" });
    boot();
    expect(document.body.classList.contains("present")).toBe(true);
    expect(get("workspace").classList.contains("collapsed")).toBe(true);
    expect(document.body.dataset["tone"]).toBe("ink");
    expect(document.documentElement.style.getPropertyValue("--stage-pad")).toBe("40px");
  });

  it("retains an intentionally empty workspace instead of restoring demos", async () => {
    get("clearAll").click();
    await confirm();
    expect(read().tree).toEqual([]);
    boot();
    expect(get("tree").children).toHaveLength(0);
    expect(read().activeId).toBeNull();
  });

  it("does not rewrite saved data on startup, and restores active HTML exactly", () => {
    const data = read();
    const source = "  <html><body>Stored sheet</body></html>  ";
    data.activeId = data.tree[0].children[1].id;
    data.tree[0].children[1].sheet = source;
    localStorage.setItem(key, JSON.stringify(data));
    const writes = vi.spyOn(Storage.prototype, "setItem");
    boot();
    expect(writes).not.toHaveBeenCalled();
    expect(get<HTMLIFrameElement>("sheetFrame").srcdoc).toBe(source);
    expect(row("الأدوات التي سنستخدمها").classList.contains("active")).toBe(true);
  });

  it("never overwrites unreadable saved data with demos", () => {
    localStorage.setItem(key, "invalid-json");
    boot();
    expect(localStorage.getItem(key)).toBe("invalid-json");
    expect(get("tree").children).toHaveLength(0);
    expect(get("autosaveStatus").classList.contains("error")).toBe(true);
  });

  it.each(["QuotaExceededError", "SecurityError"])("handles %s without claiming a successful save", (name) => {
    const original = localStorage.getItem(key);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("Denied", name); });
    expect(() => get("toggleSidebar").click()).not.toThrow();
    expect(localStorage.getItem(key)).toBe(original);
    expect(get("autosaveStatus").classList.contains("error")).toBe(true);
    expect(get("toasts").querySelector(".warn")).not.toBeNull();
  });

  it("handles restricted reads without silently loading demos", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Denied", "SecurityError"); });
    expect(boot).not.toThrow();
    expect(get("tree").children).toHaveLength(0);
    expect(get("autosaveStatus").classList.contains("error")).toBe(true);
  });
});