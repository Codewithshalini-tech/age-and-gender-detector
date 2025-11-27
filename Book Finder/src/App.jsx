import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";

function SkeletonCard() {
  return (
    <div className="bg-white/5 rounded-2xl p-5 animate-pulse">
      <div className="w-full h-64 rounded-lg bg-gradient-to-r from-white/8 to-white/6 mb-4 skeleton"></div>
      <div className="h-4 bg-white/6 rounded mb-2 w-3/4"></div>
      <div className="h-3 bg-white/6 rounded mb-1 w-1/2"></div>
      <div className="h-3 bg-white/6 rounded mt-3 w-1/4"></div>
    </div>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");

  useEffect(() => {
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    if (theme === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [theme]);

  const searchBooks = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setBooks([]); // clear previous results to show skeleton

    try {
      const res = await fetch(
        `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=24`
      );
      const data = await res.json();
      setBooks(data.items || []);
    } catch (error) {
      console.error("Error:", error);
      setBooks([]);
    } finally {
      // small delay to allow skeleton to show nicely
      setTimeout(() => setLoading(false), 450);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-gray-200">
      <Header theme={theme} setTheme={setTheme} />

      <main className="max-w-6xl mx-auto px-6 -mt-16 relative z-10">
        {/* Animated search card */}
        <section id="search" className="backdrop-blur-md bg-black/60 border border-white/6 rounded-3xl p-6 shadow-xl">
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex-1 w-full">
              <label htmlFor="q" className="sr-only">Search books</label>
              <div className="relative">
                <input
                  id="q"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && searchBooks()}
                  className="w-full bg-transparent border border-white/8 focus:border-blue-400 rounded-2xl px-5 py-4 text-lg placeholder:text-white/60 transition focus:shadow-[0_8px_30px_rgba(59,130,246,0.12)]"
                  placeholder="Search books, authors, or topics (press Enter)..."
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-2">
                  <button
                    onClick={() => { setQuery(""); setBooks([]); }}
                    className="bg-white/6 hover:bg-white/10 px-3 py-2 rounded-full"
                    title="Clear"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={searchBooks}
                className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 rounded-2xl font-semibold shadow-lg hover:scale-[1.02] transition transform"
              >
                Search
              </button>

              <button
                onClick={() => { setQuery("Harry Potter"); setTimeout(searchBooks, 60); }}
                className="bg-white/6 px-4 py-3 rounded-2xl hover:bg-white/10"
              >
                Trending
              </button>
            </div>
          </div>
        </section>

        {/* Results */}
        <section id="results" className="mt-10">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : books.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {books.map((book) => {
                const info = book.volumeInfo || {};
                const thumbnail =
                  info.imageLinks?.thumbnail?.replace("http:", "https:") ||
                  "https://via.placeholder.com/200x300?text=No+Cover";

                return (
                  <article key={book.id} className="card-flip perspective">
                    <div className="card-inner relative">
                      {/* Front */}
                      <div className="card-front bg-white/4 rounded-2xl p-4 flex flex-col h-full">
                        <img src={thumbnail} alt={info.title} className="w-full h-64 object-cover rounded-xl shadow-md" />
                        <h3 className="mt-4 font-bold text-lg line-clamp-2">{info.title}</h3>
                        <p className="text-sm text-gray-300 mt-1">{info.authors ? info.authors.join(", ") : "Unknown Author"}</p>
                        <div className="mt-auto flex items-center justify-between">
                          <a
                            href={info.previewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-300 text-sm font-medium hover:underline mt-4"
                          >
                            Preview →
                          </a>

                          <button
                            className="px-3 py-2 bg-white/6 rounded-full text-sm hover:bg-white/10"
                            aria-label="More info"
                          >
                            Flip
                          </button>
                        </div>
                      </div>

                      {/* Back */}
                      <div className="card-back bg-gradient-to-tr from-gray-900/80 to-black/80 rounded-2xl p-6 text-left">
                        <h3 className="font-bold text-lg">{info.title}</h3>
                        <p className="text-sm text-gray-300 mt-2 line-clamp-6">
                          {info.description
                            ? info.description.replace(/<\/?[^>]+(>|$)/g, "").slice(0, 800) + (info.description.length > 800 ? "..." : "")
                            : "No description available."}
                        </p>

                        <div className="mt-4 text-sm text-gray-400">
                          <div><strong>Publisher:</strong> {info.publisher || "Unknown"}</div>
                          <div className="mt-1"><strong>Published:</strong> {info.publishedDate || "Unknown"}</div>
                          <div className="mt-2"><strong>Pages:</strong> {info.pageCount || "—"}</div>
                        </div>

                        <div className="mt-6 flex gap-3">
                          <a
                            href={info.previewLink}
                            target="_blank"
                            rel="noreferrer"
                            className="px-4 py-2 rounded-full bg-blue-500/90 font-semibold hover:bg-blue-400"
                          >
                            Open Preview
                          </a>

                          <button
                            onClick={() => navigator.clipboard?.writeText(info.previewLink || "")}
                            className="px-4 py-2 rounded-full bg-white/6 hover:bg-white/10"
                          >
                            Copy Link
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="text-center text-gray-400 mt-8">
              <p className="text-xl">Search for a title to begin your cinematic reading journey.</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}