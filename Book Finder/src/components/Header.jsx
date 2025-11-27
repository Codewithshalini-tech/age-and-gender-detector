export default function Header({ theme, setTheme }) {
  return (
    <header className="w-full bg-black/40 backdrop-blur-lg border-b border-white/10 py-4 px-8 flex items-center justify-between">
      <h1 className="text-2xl font-bold">📚 Book Finder</h1>

      <button
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="px-4 py-2 bg-white/10 rounded-xl hover:bg-white/20"
      >
        {theme === "dark" ? "Light Mode" : "Dark Mode"}
      </button>
    </header>
  );
}
