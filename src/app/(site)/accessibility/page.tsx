import type { Metadata } from "next";
import { PageIntro } from "@/components/bits";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <div className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Access"
        title="How the pages are built to be used."
        lede="Steady Day aims for plain text, visible focus, and labels on every field."
      />
      <p>A skip link jumps to the main content. Public navigation, the day log, and the studio each have a named landmark. Forms use labels, not placeholder-only fields. Energy is a set of radio buttons with the number and a short hint.</p>
      <p>The palette is sage on warm white, with a honey accent for small marks. Dark paper is available from the theme button and follows a saved choice. Focus rings stay visible. Motion is limited when the browser asks for reduced motion.</p>
      <p>If a page blocks you, write to me@imrandev.bd and name the page and the assistive tool you use. This page is about the software interface. It is not a claim about medical accessibility.</p>
    </div>
  );
}
