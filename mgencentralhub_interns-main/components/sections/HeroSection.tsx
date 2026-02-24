import React from "react";
import { ShieldCheck, Rocket, UserCheck, Star, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";

interface HeroSectionProps {
  onGetStartedClick: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ onGetStartedClick }) => (
  <section className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-3xl shadow-2xl mt-8 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 min-h-[30vh] flex items-center py-8 isolate">
    {/* Decorative Background Elements (Scaled down for 30vh) */}
    <div className="absolute top-0 right-0 -mr-24 -mt-24 w-64 h-64 rounded-full bg-white/10 blur-3xl -z-10"></div>
    <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-64 h-64 rounded-full bg-blue-500/30 blur-3xl -z-10"></div>

    <div className="flex flex-col lg:flex-row justify-between items-center gap-6 w-full">
      {/* Text Content */}
      <div className="max-w-3xl text-center lg:text-left z-10 flex-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold mb-2 tracking-tight leading-tight">
          Welcome to <span className="text-blue-200">MGEN IT Solutions!</span>
        </h1>
        <p className="text-sm text-blue-50 font-medium mb-4 leading-relaxed max-w-2xl mx-auto lg:mx-0">
          Transform your business with cutting-edge IT solutions. Sign in to
          explore our services and connect with our expert team.
        </p>

        {/* ✅ FIXED: Mobile Responsive Buttons (Stack on mobile, Row on desktop) */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start w-full sm:w-auto">
          <Button
            variant="secondary"
            className="bg-white text-blue-700 hover:bg-blue-50 border-transparent shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5 font-bold h-9 px-5 text-sm rounded-lg w-full sm:w-auto flex items-center justify-center"
            onClick={onGetStartedClick}
          >
            <Star size={16} className="mr-2 fill-current" />
            Get Started
          </Button>

          <Link href="/learn-more" className="w-full sm:w-auto">
            <Button className="bg-blue-800/40 hover:bg-blue-800/60 text-white border border-blue-400/30 backdrop-blur-sm transition-all duration-300 h-9 px-5 text-sm rounded-lg flex items-center justify-center shadow-sm w-full sm:w-auto">
              Learn More
              <ArrowRight
                size={16}
                className="ml-2 group-hover:translate-x-1 transition-transform"
              />
            </Button>
          </Link>
        </div>
      </div>

      {/* Feature Cards (Right Side) - Compact Row on Desktop */}
      <div className="w-full lg:w-auto flex flex-col gap-3 z-10 overflow-x-auto pb-2 lg:pb-0 justify-center lg:justify-end">
        {[
          { icon: ShieldCheck, text: "Secure" },
          { icon: Rocket, text: "Fast" },
          { icon: UserCheck, text: "Expert" },
        ].map((item, index) => (
          <div
            key={index}
            className="group flex items-center bg-white/10 backdrop-blur-md border border-white/10 px-3 py-2 rounded-xl hover:bg-white/20 transition-all duration-300 cursor-default hover:shadow-md min-w-[120px]"
          >
            <div className="bg-white/20 p-1.5 rounded-md mr-3 group-hover:scale-110 transition-transform duration-300">
              <item.icon size={18} className="text-blue-100" />
            </div>
            <span className="text-sm font-semibold tracking-wide text-white whitespace-nowrap">
              {item.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HeroSection;