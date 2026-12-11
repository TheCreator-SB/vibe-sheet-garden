import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";

const html = readFileSync("public/vibesheet/index.html", "utf8");
const script = readFileSync("public/vibesheet/app.js", "utf8");
const get = <T extends HTMLElement>(id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing ${id}`);
  return element as T;
};
const saved = () => JSON.parse(localStorage.getItem("vibesheet.v1") || "{}");
const source = '  <!DOCTYPE html>\n<html><body><h1>Original</h1><script>window.lesson = 1;</script></body></html>  ';
const code = () => get<HTMLTextAreaElement>("sheetCode");
const submit = () => get("sheetEditorForm").dispatchEvent(new Event("submit", { cancelable: true }));

describe("HTML sheet editor", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/, "").replace(/<\/html>\s*$/, "");
    for (const dialog of document.querySelectorAll("dialog")) {
      dialog.showModal = () => { dialog.open = true; };
      dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new Event("close")); };
    }
    window.eval(script);
  });

  it("imports pasted HTML without a file picker and renders and stores the raw source", () => {
    const topic = Array.from(document.querySelectorAll<HTMLElement>(".node-row"))
      .find((row) => row.title === "الأدوات التي سنستخدمها");
    if (!topic) throw new Error("Missing topic");
    topic.click();
    get("phImport").click();
    expect(get<HTMLDialogElement>("sheetEditor").open).toBe(true);
    expect(document.getElementById("fileInput")).toBeNull();
    code().value = source;
    submit();
    const state = saved();
    expect(state.tree[0].children[1].sheet).toBe(source);
    expect(state.activeId).toBe(topic.dataset["id"]);
    expect(get<HTMLIFrameElement>("sheetFrame").srcdoc).toBe(source);
  });

  it("prefills exact HTML and refreshes equal-length edits without moving the active topic", () => {
    get("editSheetBtn").click();
    const state = saved();
    const original = state.tree[0].children[0].sheet;
    expect(code().value).toBe(original);
    const changed = original.replace("Vibe Coding", "Vibe Lesson");
    expect(changed.length).toBe(original.length);
    code().value = changed;
    submit();
    expect(saved().activeId).toBe(state.activeId);
    expect(saved().tree[0].children[0].sheet).toBe(changed);
    expect(get<HTMLIFrameElement>("sheetFrame").srcdoc).toBe(changed);
  });

  it("cancels edits without changing saved code", () => {
    const original = localStorage.getItem("vibesheet.v1");
    get("editSheetBtn").click();
    code().value = source;
    get("cancelEditor").click();
    expect(localStorage.getItem("vibesheet.v1")).toBe(original);
  });

  it("keeps the previous sheet and editor contents when storage is full", () => {
    const original = get<HTMLIFrameElement>("sheetFrame").srcdoc;
    get("editSheetBtn").click();
    code().value = source;
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Quota"); });
    submit();
    expect(get<HTMLDialogElement>("sheetEditor").open).toBe(true);
    expect(code().value).toBe(source);
    expect(get<HTMLIFrameElement>("sheetFrame").srcdoc).toBe(original);
  });

  it("blocks empty code and prevents opening the editor in teaching mode", () => {
    get("editSheetBtn").click();
    code().value = "   ";
    submit();
    expect(get<HTMLDialogElement>("sheetEditor").open).toBe(true);
    get("cancelEditor").click();
    get("presentBtn").click();
    get("editSheetBtn").click();
    expect(saved().settings.present).toBe(true);
    expect(get<HTMLDialogElement>("sheetEditor").open).toBe(false);
  });
});