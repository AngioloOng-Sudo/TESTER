import React from "react";
import { UserCheck, ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";

const FooterCTA: React.FC = () => (
  <section className="relative w-full min-h-[30vh] rounded-2xl mb-10 bg-gradient-to-r from-slate-900 to-blue-900 text-white overflow-hidden flex items-center justify-center py-8">
    
    {/* Decorative Background Elements (Subtle Glows) */}
    <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-[10%] -translate-y-1/2 w-[400px] h-[400px] bg-blue-500/20 blur-[100px] rounded-full mix-blend-screen"></div>
        <div className="absolute top-1/2 right-[10%] -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/20 blur-[100px] rounded-full mix-blend-screen"></div>
    </div>

    {/* Content Container */}
    <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center justify-center h-full">
      
      <h2 className="text-base md:text-2xl font-extrabold tracking-tight mb-4 leading-tight">
        Ready to Transform <span className="text-blue-200">Your Business?</span>
      </h2>
      
      <p className="text-base md:text-lg text-blue-100/90 font-light max-w-2xl mb-8 leading-relaxed">
        Join us today. Get access to comprehensive IT solutions, expert consultation, and personalized service recommendations.
      </p>
      
      <Link href="/register">
        <Button 
          className="
            group
            bg-white text-blue-900 
            hover:bg-blue-50 hover:text-blue-800 
            h-10 md:h-10 px-4 md:px-4
            text-base md:text-base font-bold 
            rounded-full 
            shadow-[0_4px_14px_0_rgba(255,255,255,0.39)]
            hover:shadow-[0_6px_20px_rgba(255,255,255,0.23)]
            transition-all duration-300 
            transform hover:-translate-y-1
          "
        >
          <UserCheck size={20} className="mr-2.5" />
          Create Account
          <ArrowRight size={20} className="ml-2 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
        </Button>
      </Link>

    </div>
  </section>
);

export default FooterCTA;