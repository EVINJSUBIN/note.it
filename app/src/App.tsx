import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className="h-full w-full flex flex-col relative">
      {/* Top Navigation / Toolbar */}
      <header className="h-14 border-b border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-4">
          {/* Logo Typography */}
          <h1 className="font-extrabold text-xl tracking-tight text-dark-DEFAULT dark:text-light-DEFAULT">
            Mindify.
          </h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-xs font-medium px-3 py-1.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
            Ctrl + K
          </div>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </header>

      {/* Infinite Canvas Area (Placeholder for React Flow) */}
      <main className="flex-1 relative overflow-hidden bg-light dark:bg-dark">
        {/* Grid Background */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}
        />
        
        {/* Dummy Node for preview */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div className="w-80 p-6 rounded-xl shadow-lg border border-light-border dark:border-dark-border bg-light-surface dark:bg-dark-surface transition-transform hover:scale-[1.02]">
            <h2 className="font-bold mb-2">Welcome to Mindify</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              The bold, minimalist canvas for startups and product professionals.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
