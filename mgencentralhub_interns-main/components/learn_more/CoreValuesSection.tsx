"use client";

import { Card } from "@/components/ui/card";
import { Shield, Users, Award, Heart, UserCheck, TrendingUp } from "lucide-react";
import { useTheme } from '../ThemeContext';


const coreValues = [
  {
    id: 1,
    title: "Integrity",
    description: "We uphold honesty and transparency.",
    icon: Shield,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    id: 2,
    title: "Teamwork",
    description: "We collaborate effectively.",
    icon: Users,
    color: "text-green-600",
    bgColor: "bg-green-50",
  },
  {
    id: 3,
    title: "Excellence",
    description: "We strive for excellence.",
    icon: Award,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    id: 4,
    title: "Family Spirit",
    description: "We foster a supportive environment.",
    icon: Heart,
    color: "text-pink-600",
    bgColor: "bg-pink-50",
  },
  {
    id: 5,
    title: "Customer Focus",
    description: "We prioritize client satisfaction.",
    icon: UserCheck,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
  },
  {
    id: 6,
    title: "Result-Oriented",
    description: "We deliver measurable outcomes.",
    icon: TrendingUp,
    color: "text-teal-600",
    bgColor: "bg-teal-50",
  },
];

export default function CoreValuesSection() {
  const { isDarkMode } = useTheme();

  return (
    <div className="space-y-8 scroll-section mt-16">
      <div className="text-center">
        <h2
          className={`text-4xl md:text-5xl mb-4 tracking-tight font-normal ${
            isDarkMode ? "text-white" : "text-primary"
          }`}
        >
          Our Core Values
        </h2>

        <p className={`${isDarkMode ? "text-gray-300" : "text-muted-foreground"}`}>
          Principles that guide our work and relationships
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {coreValues.map((value) => {
          const Icon = value.icon;

          return (
            <Card
              key={value.id}
              className={`p-6 rounded-[0.875rem] shadow-sm hover:shadow-lg hover:scale-[1.01] transition-all duration-200 
                ${
                  isDarkMode
                    ? "bg-gray-800 border-gray-700 text-white"
                    : "bg-white border-gray-200 text-gray-900"
                }`}
            >
              <div
                className={`p-4 rounded-[0.875rem] mb-4 w-fit ${
                  isDarkMode ? "bg-gray-700" : value.bgColor
                }`}
              >
                <Icon
                  className={`h-6 w-6 ${
                    isDarkMode ? "text-white" : value.color
                  }`}
                />
              </div>

              <h4
                className={`${isDarkMode ? "text-white" : "text-primary"} mb-2`}
              >
                {value.title}
              </h4>

              <p
                className={`${isDarkMode ? "text-gray-300" : "text-muted-foreground"}`}
              >
                {value.description}
              </p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
