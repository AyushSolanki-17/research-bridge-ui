import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useNavigate, useSearchParams } from "react-router";
import { PaperPage } from "./PaperPage";
import { SearchPage } from "./SearchPage";
import "./style.css";

function Header() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const query = params.get("q") ?? "";
  return (
    <header>
      <Link to="/" className="brand">
        Research Bridge
      </Link>
      <search>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const text = String(new FormData(event.currentTarget).get("q")).trim();
            if (text) navigate(`/?q=${encodeURIComponent(text)}`);
          }}
        >
          <input
            key={query}
            name="q"
            type="search"
            defaultValue={query}
            minLength={2}
            maxLength={300}
            required
            aria-label="Search papers"
            placeholder="Title, topic or DOI"
          />
          <button type="submit">Search</button>
        </form>
      </search>
    </header>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("index.html has no element with the ID root.");

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/papers/:id" element={<PaperPage />} />
          <Route path="*" element={<p>This page does not exist.</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  </StrictMode>,
);
