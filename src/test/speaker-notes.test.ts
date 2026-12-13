import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";

const html = readFileSync("public/vibesheet/index.html", "utf8");
const script = readFileSync("public/vibesheet/app.js", "utf8");
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const saved = () => JSON.parse(localStorage.getItem("vibesheet.v1") || "{}");
const openNotesFor = (title: string) => {
  const row = Array.from(document.querySelectorAll<HTMLElement>(".node-row")).find((r) => r.title === title)!;
  row.querySelector<HTMLButtonElement>(".node-more")!.click();
  Array.from(document.querySelectorAll<HTMLButtonElement>("#nodeMenu button")).find((b) => b.textContent!.includes("إظهار الشرح"))!.click();
};

describe("speaker notes", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.innerHTML = html.replace(/^[\s\S]*?<html[^>]*>/, "").replace(/<\/html>\s*$/, "");
    for (const d of document.querySelectorAll("dialog")) {
      d.showModal = () => { d.open = true; };
      d.close = (v?: string) => { d.open = false; if (v) d.returnValue = v; d.dispatchEvent(new Event("close")); };
    }
    window.eval(script);
  });

  it("saves notes per topic, marks the row, and leaves the sheet HTML untouched", () => {
    const sheet = saved().tree[0].children[0].sheet;
    openNotesFor("ما هو الـ Vibe Coding؟");
    $<HTMLTextAreaElement>("notesText").value = "# مقدمة\n- نقطة";
    $("notesSave").click();
    const node = saved().tree[0].children[0];
    expect(node.notes).toBe("# مقدمة\n- نقطة");
    expect(node.sheet).toBe(sheet);
    expect($<HTMLIFrameElement>("sheetFrame").srcdoc).toBe(sheet);
    expect(document.querySelectorAll(".note-mark").length).toBe(1);
    expect($("notesRead").querySelector("h3")!.textContent).toBe("مقدمة");
  });

  it("deletes notes only after confirmation", async () => {
    openNotesFor("التخطيط");
    $<HTMLTextAreaElement>("notesText").value = "نص";
    $("notesSave").click();
    $("notesDelete").click();
    $<HTMLDialogElement>("dialog").close("ok");
    await Promise.resolve(); await Promise.resolve();
    expect(saved().tree[2].children[0].notes).toBeUndefined();
    expect(document.querySelectorAll(".note-mark").length).toBe(0);
  });
});
