"use client";

import { ReactNode, useState, useEffect } from "react";
import { Star, Edit, Trash2, LayoutGrid, Lock, Info, User } from "lucide-react";
import { System } from "@/src/types/system";
import { ICON_MAP } from "@/src/lib/icons";
import Image from "next/image";

interface SystemCardProps {
  system: System & {
    is_favorite?: boolean;
    iconUrl?: string;
    description?: string;
    color?: string;
    icon_name?: string;
    is_personal?: boolean;
    owner_employee_id?: number;
  };
  onEdit?: (system: System) => void;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string, isFavorite: boolean) => void;
  showActions?: boolean;
  isOwnedByCurrentUser?: boolean;
  variant?: "default" | "comingSoon";
  scheduledDate?: Date | string;
  badgeText?: string;
  isAdmin?: boolean;
  icon?: ReactNode;
  iconBg?: string;
}

export default function SystemCard({
  system,
  onEdit,
  onDelete,
  onToggleFavorite,
  showActions = false,
  isOwnedByCurrentUser = false,
  variant = "default",
  scheduledDate,
  badgeText = "Coming Soon",
  isAdmin = false,
  icon,
  iconBg,
}: SystemCardProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [system.iconUrl]);

  const isPersonal = system.is_personal || false;
  const isFavorite = system.is_favorite;

  const iconName = system.icon_name || "LayoutGrid";
  // @ts-ignore
  const Icon = ICON_MAP[iconName] || LayoutGrid;

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleFavorite) {
      onToggleFavorite(system.id, !system.is_favorite);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEdit) onEdit(system);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onDelete) onDelete(system.id);
  };

  const hasActions = showActions || onEdit || onDelete || onToggleFavorite;

  // Decide rendering mode
  const isComingSoon = variant === "comingSoon";
  const customStatusLabel = ((system as any).status_custom_label || "").trim();
  const statusDescription = ((system as any).status_description || "").trim();
  const badge = isComingSoon
    ? (system as any).rawStatus === "maintenance"
      ? customStatusLabel || "Unavailable"
      : (system as any).rawStatus === "scheduled"
        ? "Coming Soon"
        : customStatusLabel || "Unavailable"
    : null;

  // Format scheduled date if provided
  const formattedDate = typeof scheduledDate === "string"
    ? scheduledDate
    : scheduledDate
      ? new Date(scheduledDate as Date).toLocaleString()
      : "TBA";

  return (
    // ── data-tour="system-card" identifies each card for the tour ──────────
    <a
      draggable="false"
      data-tour="system-card"
      href={isComingSoon ? "#" : system.url || "#"}
      target="_blank"
      rel="noopener noreferrer"
      className={`
        relative block 
        h-40 md:h-52 
        bg-white dark:bg-gray-800
        rounded-xl border border-gray-200 dark:border-gray-700
        p-3 md:p-5
        hover:shadow-xl transition-all group
        focus:outline-none focus:ring-4 focus:ring-blue-500/50
        border-l-4
        ${
          system.is_favorite
            ? "border-l-yellow-400 dark:border-l-yellow-400"
            : isPersonal
            ? "border-l-purple-500 dark:border-l-purple-500"
            : "border-l-blue-500 dark:border-l-blue-500"
        }
        ${isComingSoon ? `opacity-70 saturate-50 ${!isAdmin ? "cursor-not-allowed" : ""}` : ""}
      `}
      onClick={(e) => {
        if (isComingSoon && !isAdmin) e.preventDefault();
      }}
    >
      {isComingSoon && (
        <div className="absolute inset-0 bg-gray-100/30 dark:bg-gray-900/30 rounded-xl pointer-events-none z-[5]" />
      )}

      {badge && !isPersonal && (
        <div className="absolute top-3 right-3 z-20 group-hover:opacity-0 transition-opacity duration-200 pointer-events-none">
          <span className="inline-block bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-[10px] md:text-xs font-semibold px-2 md:px-3 py-0.5 md:py-1 rounded-full italic">
            {badge}
          </span>
        </div>
      )}

      {/* ACTIONS */}
      {hasActions && (
        <div className="absolute top-2 left-2 right-2 md:top-3 md:left-3 md:right-3 flex justify-between items-start z-20 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
          <div>
            {onToggleFavorite && (
              // ── data-tour="star-btn" is what the tour spotlights ─────────
              <button
                type="button"
                data-tour="star-btn"
                onClick={handleToggleFavorite}
                className={`p-1.5 md:p-2 rounded-full shadow-sm backdrop-blur-sm transition-all cursor-pointer z-30 flex items-center justify-center ${
                  system.is_favorite
                    ? "text-yellow-500 bg-yellow-50/90 hover:bg-yellow-100 dark:bg-gray-700/80 hover:scale-110"
                    : "text-gray-400 bg-white/90 dark:bg-gray-700/80 hover:bg-gray-100 hover:text-gray-600 hover:scale-110"
                }`}
                style={{ width: "32px", height: "32px" }}
              >
                <Star size={16} fill={system.is_favorite ? "currentColor" : "none"} />
              </button>
            )}
          </div>

          <div className="flex space-x-1 md:space-x-2">
            {onEdit && (
              <button
                type="button"
                onClick={handleEdit}
                className="flex items-center justify-center p-1.5 md:p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors shadow-sm z-30"
                title="Edit System"
                style={{ width: "32px", height: "32px" }}
              >
                <Edit size={16} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={handleDelete}
                className="flex items-center justify-center p-1.5 md:p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors shadow-sm z-30"
                title="Delete System"
                style={{ width: "32px", height: "32px" }}
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex flex-col items-center text-center justify-center h-full pt-1 md:pt-2">
        {isPersonal && (
          <div
            className={`
              z-20 flex gap-1
              mb-1 md:mb-0
              justify-center lg:justify-start
              lg:absolute lg:top-3 lg:right-3
              transition-opacity duration-200
              lg:group-hover:opacity-0
              pointer-events-none
            `}
          >
            <span className="inline-flex items-center gap-1 px-2 py-0.5 md:py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-[10px] md:text-xs font-medium rounded-full border border-purple-200 dark:border-purple-700 transition-opacity duration-200 group-hover:opacity-0">
              <User size={10} />
              Personal
            </span>
          </div>
        )}

        <div
          className={`
            w-14 h-14 md:w-20 md:h-20 
            rounded-xl md:rounded-2xl 
            flex items-center justify-center 
            transition-transform duration-300 group-hover:scale-110 
            mb-2 md:mb-3 
            overflow-hidden 
            relative
            ${
              system.iconUrl && !imgError
                ? "bg-transparent"
                : iconBg ||
                  system.color ||
                  (isPersonal ? "bg-purple-500" : "bg-blue-500")
            }
            ${isComingSoon ? "saturate-0 opacity-70" : ""}
          `}
        >
          {system.iconUrl && !imgError ? (
            <img
              src={system.iconUrl}
              alt={`${system.title} icon`}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : icon ? (
            <span className="w-6 h-6 text-white flex items-center justify-center">
              {icon}
            </span>
          ) : (
            <Image
              src="/logos/microgen-iconlogo.png"
              alt="Microgenesis Logo"
              fill
              className="object-contain brightness-0 invert p-2"
              sizes="(max-width: 768px) 56px, 80px"
            />
          )}
        </div>

        <h3
          className={`text-sm md:text-base font-semibold transition-all duration-300 px-1 md:px-2 truncate w-full ${
            isComingSoon
              ? "text-gray-500 dark:text-gray-400"
              : "text-gray-900 dark:text-gray-100"
          }`}
        >
          {system.title}
          {isPersonal && isOwnedByCurrentUser && (
            <span className="ml-1 text-xs text-purple-500" title="You own this system">
              ★
            </span>
          )}
        </h3>

        <div className="grid grid-rows-[0fr] opacity-0 group-hover:grid-rows-[1fr] group-hover:opacity-100 transition-all duration-300 ease-in-out w-full">
          <div className="overflow-hidden">
            <p className="text-[10px] md:text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2 px-2">
              {system.description}
            </p>
          </div>
        </div>

        {isComingSoon && formattedDate && (
          <div className="flex items-center gap-2 text-[10px] md:text-xs mt-1 md:mt-2 text-gray-400 dark:text-gray-500">
            <Lock size={12} className="md:w-3.5 md:h-3.5" />
            <span className="font-medium">
              {(system as any).rawStatus === "maintenance"
                ? statusDescription || customStatusLabel || "Under Maintenance"
                : (system as any).rawStatus === "scheduled"
                  ? statusDescription || `Coming Soon${formattedDate !== "TBA" ? ` • ${formattedDate}` : ""}`
                  : statusDescription || customStatusLabel || "Temporarily Unavailable"}
            </span>
          </div>
        )}
      </div>
    </a>
  );
}
