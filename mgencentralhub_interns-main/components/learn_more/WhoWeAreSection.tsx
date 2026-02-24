"use client";

import { Card } from "@/components/ui/card";
import { useTheme } from '../ThemeContext';


export default function WhoWeAreSection() {
  const { isDarkMode } = useTheme();

  return (
    <div className="scroll-section">
      <Card
        className={`relative overflow-hidden p-6 md:p-8 rounded-[0.875rem] border shadow-2xl transition-colors duration-500 ${
          isDarkMode
            ? "bg-blue-900 border-blue-800 text-white"
            : "bg-blue-500 border-blue-400 text-white"
        }`}
      >
        <div className="relative text-center max-w-5xl mx-auto space-y-6">
          <div
            className={`inline-flex items-center gap-2 ${
              isDarkMode ? "bg-blue-800" : "bg-blue-400"
            } px-4 py-2 rounded-full border border-blue-300`}
          >
            <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
            <span className="text-sm font-medium">Serving Businesses Since 1988</span>
          </div>

          <h2 className="text-4xl md:text-5xl tracking-tight font-semibold">Who We Are</h2>

          <div className={`p-6 rounded-[0.875rem] border border-blue-300`}>
            <p className="leading-relaxed text-base md:text-lg mb-6">
              We started <span className="font-semibold">Microgenesis in 1988</span> to cater to
              businesses' growing needs. From humble beginnings in software development, we now
              provide <span className="font-semibold">IT solutions nationwide</span>, partnering
              with <span className="font-semibold">leading IT vendors</span>.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-stretch gap-3">
              {[
                { number: "35+", label: "Years of Excellence" },
                { number: "Nationwide", label: "Coverage" },
                { number: "Full", label: "IT Solutions" },
              ].map((stat, idx) => (
                <div
                  key={idx}
                  className={`flex-1 min-w-0 p-3 rounded-[0.875rem] border shadow-sm 
                    hover:shadow-lg transition-all duration-300 ${
                      isDarkMode
                        ? "bg-blue-800 border-blue-700 text-white"
                        : "bg-blue-400 border-blue-300 text-white"
                    }`}
                >
                  <div className="text-xl md:text-2xl font-bold mb-1">{stat.number}</div>
                  <div className="text-xs text-white">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
