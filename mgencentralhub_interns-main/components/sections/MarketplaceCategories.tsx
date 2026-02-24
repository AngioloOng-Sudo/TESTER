// app/components/sections/MarketplaceCategories.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Shield,
  Cloud,
  Wifi,
  Code,
  Monitor,
  GraduationCap,
  Server,
  Users,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";

const MarketplaceCategories: React.FC = () => {
  const categories = [
    {
      name: "Cybersecurity",
      description: "Protection against digital threats",
      icon: Shield,
      color: "from-red-500 to-red-600",
      count: 42,
      popular: true,
    },
    {
      name: "Cloud & Servers",
      description: "Scalable infrastructure solutions",
      icon: Cloud,
      color: "from-blue-500 to-blue-600",
      count: 38,
      popular: true,
    },
    {
      name: "Networking",
      description: "Connectivity and infrastructure",
      icon: Wifi,
      color: "from-emerald-500 to-emerald-600",
      count: 27,
    },
    {
      name: "Software Solutions",
      description: "Business applications & tools",
      icon: Code,
      color: "from-violet-500 to-purple-600",
      count: 56,
    },
    {
      name: "Hardware / Devices",
      description: "Computers, peripherals & equipment",
      icon: Monitor,
      color: "from-amber-500 to-orange-600",
      count: 34,
      popular: true,
    },
    {
      name: "Training & Certification",
      description: "Skills development programs",
      icon: GraduationCap,
      color: "from-indigo-500 to-indigo-600",
      count: 19,
    },
    {
      name: "Infrastructure",
      description: "Data center & server solutions",
      icon: Server,
      color: "from-cyan-500 to-sky-600",
      count: 23,
    },
    {
      name: "Business Packages",
      description: "Complete bundled solutions",
      icon: Users,
      color: "from-pink-500 to-rose-600",
      count: 12,
      popular: true,
    },
  ];

  const slugify = (value: string) =>
    value
      .toLowerCase()
      .replace(/\//g, " ") // "Hardware / Devices" -> "Hardware   Devices"
      .replace(/&/g, "and") // "Cloud & Servers" -> "Cloud and Servers"
      .replace(/[^\w\s-]/g, "") // remove weird chars
      .trim()
      .replace(/\s+/g, "-"); // spaces -> dashes

  return (
    <section className="py-10 lg:py-14 bg-gradient-to-b from-white to-gray-50 dark:from-black dark:to-gray-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-10 lg:mb-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 rounded-full bg-white/70 dark:bg-white/5 border border-gray-200/70 dark:border-white/10 px-4 py-2 shadow-sm backdrop-blur"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
              Marketplace
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            Browse by Category
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-base md:text-lg"
          >
            Explore IT solutions for teams of every size, without getting lost in a million products.
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {categories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="h-full"
            >
              <Link
                href={`/category/${slugify(category.name)}`}
                className="group block h-full"
              >
                <div className="relative h-full rounded-3xl border border-gray-200/70 dark:border-white/10 bg-white dark:bg-gray-950 p-6 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
                  {/* subtle hover ring */}
                  <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-transparent group-hover:ring-blue-500/20 dark:group-hover:ring-blue-400/20 transition" />

                  {/* top row */}
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`relative inline-flex p-3 rounded-2xl bg-gradient-to-r ${category.color} text-white shadow-sm`}
                    >
                      <category.icon className="w-6 h-6" />
                      {/* tiny glow */}
                      <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 group-hover:opacity-100 transition" />
                    </div>

                    {category.popular && (
                      <span className="inline-flex items-center rounded-full bg-amber-100 text-amber-900 px-2.5 py-1 text-[11px] font-semibold border border-amber-200">
                        Popular
                      </span>
                    )}
                  </div>

                  {/* content */}
                  <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {category.name}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {category.description}
                  </p>

                  {/* footer */}
                  <div className="mt-6 pt-5 border-t border-gray-200/70 dark:border-white/10 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200/70 dark:border-white/10 px-2.5 py-1 text-xs font-medium text-gray-700 dark:text-gray-300">
                      {category.count} products
                    </span>

                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Explore
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-10">
          <Link href="/categories">
            <Button className="w-full sm:w-auto px-8 h-12 rounded-xl font-semibold shadow-sm hover:shadow-lg transition-all">
              Explore All Categories
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MarketplaceCategories;
