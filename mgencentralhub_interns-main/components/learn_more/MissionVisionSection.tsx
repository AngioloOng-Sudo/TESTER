"use client";

import { Card } from "@/components/ui/card";
import { Target, Eye } from "lucide-react";
import { useTheme } from '../ThemeContext';

export default function MissionVisionSection() {
  const { isDarkMode } = useTheme();

  return (
    <div className="grid md:grid-cols-2 gap-8 scroll-section mt-16">
      {/* MISSION */}
      <Card
        className={`${
          isDarkMode
            ? "bg-gray-800 border-gray-700 text-white"
            : "bg-white border-gray-200 text-gray-900"
        } p-6 md:p-8 rounded-[0.875rem] border shadow-sm transition-all duration-300 group
        hover:-translate-y-1 hover:shadow-xl hover:border-primary/40`}
      >
        <div className="flex items-start gap-4 mb-4">
          <div
            className={`${
              isDarkMode ? "bg-primary/20" : "bg-primary/10"
            } p-3 rounded-[0.875rem] group-hover:bg-primary/20 transition-colors`}
          >
            <Target
              className={`h-6 w-6 ${
                isDarkMode ? "text-white" : "text-primary"
              }`}
            />
          </div>

          <h3
            className={`text-xl ${
              isDarkMode ? "text-white" : "text-primary"
            }`}
          >
            Mission
          </h3>
        </div>

        <p
          className={`${
            isDarkMode ? "text-gray-300" : "text-muted-foreground"
          } leading-relaxed`}
        >
          To provide cost-effective solutions that empower our clients to
          succeed.
        </p>
      </Card>

      {/* VISION */}
      <Card
        className={`${
          isDarkMode
            ? "bg-gray-800 border-gray-700 text-white"
            : "bg-white border-gray-200 text-gray-900"
        } p-6 md:p-8 rounded-[0.875rem] border shadow-sm transition-all duration-300 group
        hover:-translate-y-1 hover:shadow-xl hover:border-primary/40`}
      >
        <div className="flex items-start gap-4 mb-4">
          <div
            className={`${
              isDarkMode ? "bg-primary/20" : "bg-primary/10"
            } p-3 rounded-[0.875rem] group-hover:bg-primary/20 transition-colors`}
          >
            <Eye
              className={`h-6 w-6 ${
                isDarkMode ? "text-white" : "text-primary"
              }`}
            />
          </div>

          <h3
            className={`text-xl ${
              isDarkMode ? "text-white" : "text-primary"
            }`}
          >
            Vision
          </h3>
        </div>

        <p
          className={`${
            isDarkMode ? "text-gray-300" : "text-muted-foreground"
          } leading-relaxed`}
        >
          A productive society where businesses contribute positively using
          technology.
        </p>
      </Card>
    </div>
  );
}
