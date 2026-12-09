import { createFileRoute } from "@tanstack/react-router";

// VibeSheet itself is three plain files in public/vibesheet/; this page just shows it full-screen.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VibeSheet — أوراق دروس Vibe Coding" },
      { name: "description", content: "مساحة عرض أوراق دروس HTML لتدريس دورة Vibe Coding." },
      { property: "og:title", content: "VibeSheet" },
      { property: "og:description", content: "مساحة عرض أوراق دروس HTML لتدريس دورة Vibe Coding." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <iframe
      src="/vibesheet/index.html"
      title="VibeSheet"
      className="fixed inset-0 h-screen w-screen border-0"
    />
  );
}
