// app/login/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Loader2, Moon, Sun } from 'lucide-react';
import Image from 'next/image';

// Microsoft Icon Component
const MicrosoftIcon = ({ className = "w-6 h-6", ...props }: React.SVGProps<SVGSVGElement>) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 23 23"
      className={className}
      {...props}
    >
      <path fill="#F35325" d="M1 1h10v10H1z" />
      <path fill="#81BC06" d="M12 1h10v10H12z" />
      <path fill="#05A6F0" d="M1 12h10v10H1z" />
      <path fill="#FFBA08" d="M12 12h10v10H12z" />
    </svg>
  );
};

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Initialize dark mode from localStorage or system preference
  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true' ||
      (window.matchMedia('(prefers-color-scheme: dark)').matches && !localStorage.getItem('darkMode'));
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // jerwin code: Microsoft SSO Login Handler
  const loginWithMicrosoft = async () => {
    setIsLoading(true);

    try {
      // Redirect to backend Microsoft login endpoint
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "/api";
      window.location.href = `${apiUrl}/auth/microsoft/login/`;
    } catch (error) {
      console.error('Microsoft SSO Error:', error);
      setIsLoading(false);
    }
  };
  // jerwin code end

  return (
    <div className="h-[100dvh] w-full overflow-hidden overscroll-none bg-gradient-to-br from-slate-200 via-sky-100 to-blue-200 dark:from-gray-900 dark:via-gray-900 dark:to-blue-900/10">
      {/* Animated Background - Only Small Particles */}
      <BackgroundAnimation />

      {/* Dark Mode Toggle - STYLED LIKE NAVBAR */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.4 }}
        className="fixed top-6 right-6 z-50"
      >
        <button
          onClick={toggleDarkMode}
          className="p-3 rounded-full text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 transition-all duration-300"
          aria-label="Toggle dark mode"
        >
          {/* Relative container for the icons, just like Navbar */}
          <div className="relative w-6 h-6">
            <Moon
              className={`absolute inset-0 h-6 w-6 transition-all duration-300 ${!darkMode
                  ? "scale-100 rotate-0"
                  : "scale-0 -rotate-90 opacity-0"
                }`}
            />
            <Sun
              className={`absolute inset-0 h-6 w-6 text-yellow-500 transition-all duration-300 ${darkMode
                  ? "scale-100 rotate-0"
                  : "scale-0 rotate-90 opacity-0"
                }`}
            />
          </div>
        </button>
      </motion.div>

      {/* Main Content */}
      <main className="relative z-10 h-full w-full flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          {/* Logo Container */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex justify-center mb-1"
          >
            <Image
              src="/logos/mgen-light.png"
              alt="MicroGenesis Business Solutions"
              width={380}
              height={110}
              priority
              className="object-contain dark:brightness-0 dark:invert"
            />
          </motion.div>

          {/* Portal Title */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center mb-6"
          >
            <p className="text-gray-600 dark:text-gray-400 text-sm md:text-base">
              Centralized access to all Microgenesis Systems
            </p>
          </motion.div>

          {/* Microsoft SSO Button */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <button
              onClick={loginWithMicrosoft}
              disabled={isLoading}
              className="group relative w-full max-w-sm mx-auto flex items-center justify-center gap-3 px-6 py-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {/* Background glow on hover */}
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 dark:from-blue-500/10 dark:to-cyan-500/10 opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-300" />

              {/* Microsoft Logo */}
              <div className="relative flex-shrink-0">
                <MicrosoftIcon className="w-6 h-6" />
              </div>

              {/* Button Text */}
              <div className="relative flex-1 text-center">
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-400" />
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      Connecting...
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">
                      Sign in with Microsoft
                    </span>
                    <ArrowRight className="w-4 h-4 text-gray-500 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                  </div>
                )}
              </div>

              {/* Border animation on hover */}
              <div className="absolute inset-0 border-2 border-transparent group-hover:border-blue-500/20 dark:group-hover:border-blue-400/20 rounded-xl transition-all duration-300 pointer-events-none" />
            </button>

            {/* Enterprise Note */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6 px-4"
            >
              Enterprise authentication via Microsoft Entra ID
              <br />
              <span className="text-[10px]">Only authorized Microgenesis Business Systems Employees</span>
            </motion.p>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}

function BackgroundAnimation() {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    // Only keeping the small floating particles
    setParticles(
      Array.from({ length: 25 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        duration: Math.random() * 4 + 3,
        delay: i * 0.1,
      }))
    );
  }, []);

  if (!particles.length) return null;

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* UPDATED: dark:bg-white to make dots white in dark mode */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute h-1 w-1 rounded-full 
            bg-blue-500 dark:bg-white"
          style={{
            left: `${p.x}vw`,
            top: `${p.y}vh`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}