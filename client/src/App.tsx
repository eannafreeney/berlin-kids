import { useEffect, useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import { graphqlRequest } from "./lib/graphqlClient";
import "./App.css";

type HomeData = {
  cities: Array<{ id: string; name: string; slug: string }>;
  categories: Array<{ id: string; name: string; slug: string }>;
  events: Array<{ id: string; title: string; slug: string; isFeatured: boolean }>;
};

function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const query = `
      query HomeData {
        cities { id name slug }
        categories { id name slug }
        events { id title slug isFeatured }
      }
    `;

    graphqlRequest<HomeData>(query)
      .then((result) => {
        setData(result);
        setError(null);
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : "Unknown GraphQL error";
        setError(message);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section>
      <h1>Berlin Kids</h1>
      <p>Vite + React Router + GraphQL client is ready.</p>
      {loading && <p>Loading GraphQL data...</p>}
      {error && <p>GraphQL error: {error}</p>}
      {data && (
        <>
          <p>
            Cities: <strong>{data.cities.length}</strong> | Categories:{" "}
            <strong>{data.categories.length}</strong> | Events:{" "}
            <strong>{data.events.length}</strong>
          </p>
          <ul>
            {data.events.slice(0, 5).map((event) => (
              <li key={event.id}>
                {event.title} ({event.isFeatured ? "featured" : "standard"})
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function AboutPage() {
  return (
    <section>
      <h1>About</h1>
      <p>This route is here as a starter for your app pages.</p>
    </section>
  );
}

function App() {
  return (
    <main>
      <nav>
        <Link to="/">Home</Link> | <Link to="/about">About</Link>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
      </Routes>
    </main>
  );
}

export default App;
