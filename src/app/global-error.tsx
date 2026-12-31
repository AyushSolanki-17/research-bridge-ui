"use client";

import "@/styles/globals.css";

/** Shown when the frame around every page crashes. It uses no other part of the app. */
export default function AppCrash({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <title>Research Bridge stopped working</title>
      <body className="crash">
        <main role="alert">
          <h1>Research Bridge stopped working</h1>
          <p>
            The fault is in our app. Saved work is safe. Text that you had not saved may be lost.
          </p>
          <button type="button" onClick={retry}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
