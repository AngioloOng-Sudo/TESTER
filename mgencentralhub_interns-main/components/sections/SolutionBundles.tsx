// app/components/sections/SolutionBundles.tsx
"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Package,
  Zap,
  Shield,
  Users,
  Check,
  ArrowRight,
  Star,
  Sparkles,
} from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";

const SolutionBundles: React.FC = () => {
  const bundles = [
    {
      name: "Startup IT Kit",
      description:
        "Everything a growing startup needs to establish secure and scalable IT infrastructure.",
      price: 14999,
      monthlyPrice: 499,
      savings: 30,
      features: [
        "Basic Security Suite",
        "Cloud Storage (1TB)",
        "5 User Licenses",
        "Email Hosting",
        "Basic Support",
        "Backup Solution",
      ],
      bestFor: "Small teams & startups",
      color: "from-emerald-500 to-teal-600",
      popular: true,
    },
    {
      name: "Enterprise Security",
      description:
        "Complete cybersecurity solution for large organizations with strict compliance needs.",
      price: 49999,
      monthlyPrice: 1699,
      savings: 25,
      features: [
        "Advanced Firewall",
        "Endpoint Protection",
        "SIEM Solution",
        "Security Training",
        "24/7 Monitoring",
        "Compliance Reporting",
        "Incident Response",
        "VPN Gateway",
      ],
      bestFor: "Enterprises & Regulated",
      color: "from-rose-500 to-red-600",
      featured: true,
    },
    {
      name: "Remote Office",
      description:
        "Complete solution for distributed teams with premium collaboration tools.",
      price: 29999,
      monthlyPrice: 999,
      savings: 20,
      features: [
        "Collaboration Suite",
        "Secure VPN",
        "Video Conferencing",
        "Cloud Storage (5TB)",
        "Endpoint Security",
        "IT Support",
        "Backup & Recovery",
      ],
      bestFor: "Remote & Hybrid teams",
      color: "from-blue-500 to-indigo-600",
      popular: true,
    },
    {
      name: "Digital Transformation",
      description:
        "End-to-end digital package for modernizing complex business operations.",
      price: 89999,
      monthlyPrice: 2999,
      savings: 35,
      features: [
        "Cloud Migration",
        "Process Automation",
        "Data Analytics",
        "CRM Integration",
        "Training Program",
        "Dedicated Support",
        "Strategy Consulting",
        "Implementation",
      ],
      bestFor: "Mid to Large Business",
      color: "from-violet-500 to-purple-600",
    },
  ];

  const Badge = ({
    type,
  }: {
    type: "popular" | "featured" | "savings";
  }) => {
    if (type === "popular") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 px-2.5 py-1 text-[11px] font-semibold border border-amber-200">
          <Star className="h-3 w-3 fill-amber-900" />
          Most Popular
        </span>
      );
    }
    if (type === "featured") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-white/15 text-white px-2.5 py-1 text-[11px] font-semibold border border-white/20 backdrop-blur">
          <Sparkles className="h-3 w-3" />
          Featured
        </span>
      );
    }
    return (
      <span className="inline-flex items-center rounded-full bg-black/10 text-white px-2.5 py-1 text-[11px] font-semibold border border-white/15 backdrop-blur">
        Save
      </span>
    );
  };

  return (
    <section className="py-10 lg:py-14 bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-black">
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
              Solution Bundles
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="mt-4 text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-gray-900 dark:text-white"
          >
            Packages that scale with your business
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-base md:text-lg leading-relaxed"
          >
            Curated bundles with clear value, faster setup, and predictable costs.
          </motion.p>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {bundles.map((bundle, index) => (
            <motion.div
              key={bundle.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="group"
            >
              <div className="h-full rounded-3xl border border-gray-200/70 dark:border-white/10 bg-white dark:bg-gray-950 shadow-sm hover:shadow-xl transition-all overflow-hidden">
                {/* Top Bar */}
                <div className="relative p-6 sm:p-7">
                  {/* Accent stripe */}
                  <div
                    className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${bundle.color}`}
                  />

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 px-3 py-1.5 text-[11px] font-semibold text-gray-700 dark:text-gray-200">
                      <Users className="h-3.5 w-3.5 text-gray-500 dark:text-gray-300" />
                      {bundle.bestFor}
                    </span>

                    {bundle.popular && <Badge type="popular" />}
                    {bundle.featured && <Badge type="featured" />}
                    {bundle.savings > 0 && (
                      <span className="inline-flex items-center rounded-full bg-gray-900 text-white dark:bg-white dark:text-gray-900 px-2.5 py-1 text-[11px] font-semibold">
                        Save {bundle.savings}%
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                        {bundle.name}
                      </h3>
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-xl">
                        {bundle.description}
                      </p>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <div className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        ₱{bundle.price.toLocaleString()}
                      </div>
                      <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        ₱{bundle.monthlyPrice.toLocaleString()}/mo
                      </div>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="px-6 sm:px-7 pb-6 sm:pb-7">
                  <div className="flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                    <Package className="h-4 w-4 text-gray-400" />
                    What’s included
                  </div>

                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                    {bundle.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 border border-gray-200/70 dark:border-white/10">
                          <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                        </span>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div className="mt-7 pt-6 border-t border-gray-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center justify-center sm:justify-start gap-4 text-xs text-gray-500 dark:text-gray-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5" />
                        Enterprise Support
                      </span>
                      <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
                      <span className="inline-flex items-center gap-1.5">
                        <Zap className="h-3.5 w-3.5" />
                        Quick Setup
                      </span>
                    </div>

                    <div className="w-full sm:w-auto flex gap-3">
                      <Button
                        variant="outline"
                        className="w-full sm:w-auto rounded-xl border-gray-200 dark:border-white/10"
                      >
                        View details
                      </Button>
                      <Button className="w-full sm:w-auto rounded-xl font-semibold group">
                        Configure
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 lg:mt-14 text-center"
        >
          <div className="relative max-w-4xl mx-auto rounded-3xl border border-gray-200/70 dark:border-white/10 bg-white dark:bg-gray-950 p-8 sm:p-10 shadow-sm overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-transparent to-purple-500/10" />
            <div className="relative">
              <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Need a custom package?
              </h3>
              <p className="mt-3 text-gray-600 dark:text-gray-400 max-w-xl mx-auto text-base sm:text-lg">
                Tell us what you need and we’ll build a tailored solution that fits your scope and budget.
              </p>

              <div className="mt-7">
                <Link href="/contact/solutions">
                  <Button
                    size="lg"
                    className="w-full sm:w-auto px-8 h-12 rounded-xl font-semibold"
                  >
                    Request Custom Quote
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SolutionBundles;
