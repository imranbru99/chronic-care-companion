"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Georgia, serif", background: "#f7f3ea", color: "#1e2a22", padding: "2rem" }}>
        <h1>Steady Day needs a fresh load</h1>
        <p>The app shell failed. This is not a medical message.</p>
        <button type="button" onClick={() => reset()}>
          Try again
        </button>
      </body>
    </html>
  );
}
