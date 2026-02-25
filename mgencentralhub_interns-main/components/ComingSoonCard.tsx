"use client";

import SystemCard from "./SystemCard";
import { ReactNode } from "react";

interface ComingSoonCardProps {
  icon: ReactNode;
  iconBg: string;
  title: string;
  description: string;
  scheduledDate: Date | string;
  badgeText?: string;
  isAdmin?: boolean;
  iconUrl?: string;
  statusCustomLabel?: string; // ✅
  statusDescription?: string;
}

export default function ComingSoonCard({
  icon,
  iconBg,
  title,
  description,
  scheduledDate,
  badgeText = "Coming Soon",
  isAdmin = false,
  iconUrl,
  statusCustomLabel, // ✅ destructured
  statusDescription,
}: ComingSoonCardProps) {
  const system = {
    id: `coming_${title}`,
    title,
    description,
    url: "",
    iconUrl: iconUrl || "",
    icon_name: "",
    color: iconBg,
    is_favorite: false,
    rawStatus: badgeText === "Unavailable" ? "maintenance"
      : badgeText === "Coming Soon" ? "scheduled"
        : "maintenance",
    status_custom_label: statusCustomLabel || "", // ✅ no syntax error
    status_description: statusDescription || "",
    comingSoonDate: typeof scheduledDate === "string"
      ? scheduledDate
      : scheduledDate ? new Date(scheduledDate).toISOString() : "",
  } as any;

  return (
    <SystemCard
      system={system}
      variant="comingSoon"
      scheduledDate={scheduledDate}
      badgeText={badgeText}
      isAdmin={isAdmin}
      icon={icon}
      iconBg={iconBg}
    />
  );
}
