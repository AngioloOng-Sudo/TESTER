"use client";

import { RefObject } from "react";
import { Star, Move, ArrowDownToLine } from "lucide-react";
import { motion } from "framer-motion";
import { System } from "@/src/types/system";
import SystemCard from "@/components/SystemCard";
import { PaginationControls, DottedPaginationControls, usePagination } from "./SystemAccessPagination";
import { SkeletonCard } from "./SystemAccessSkeletons";
import { ExtendedSystem, SystemAccessRole, canEditSystem } from "@/src/hooks/useSystemAccess";

const DRAG_TRANSITION = { bounceStiffness: 600, bounceDamping: 20 };
const SCROLLBAR_STYLES =
  "[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:black/50 [&::-webkit-scrollbar-thumb]:rounded-full";

const formatStatusText = (status: string): string =>
  status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "";

interface SystemAccessFavoritesSectionProps {
  role: SystemAccessRole;
  currentUserId?: number;
  favoriteSystems: ExtendedSystem[];
  isLoading: boolean;
  isMobile: boolean;
  viewMode: "grid" | "list";
  isDragging: boolean;
  draggingSource: string | null;
  isOverFavorites: boolean;
  show: boolean;
  favoritesContainerRef: RefObject<HTMLDivElement>;
  favoritesDropZoneRef: RefObject<HTMLDivElement>;
  pageSize: number;
  onToggleFavorite: (id: string, isFavorite: boolean) => void;
  onEditSystem: (system: System) => void;
  onDeleteSystem: (system: ExtendedSystem) => void;
  onDragStart: () => void;
  onDrag: (e: any, info: any) => void;
  onDragEnd: (e: any, info: any, id: string, source: "favorites") => void;
  onDragClick: (e: React.MouseEvent) => void;
}

export function SystemAccessFavoritesSection({
  role,
  currentUserId,
  favoriteSystems,
  isLoading,
  isMobile,
  viewMode,
  isDragging,
  draggingSource,
  isOverFavorites,
  show,
  favoritesContainerRef,
  favoritesDropZoneRef,
  pageSize,
  onToggleFavorite,
  onEditSystem,
  onDeleteSystem,
  onDragStart,
  onDrag,
  onDragEnd,
  onDragClick,
}: SystemAccessFavoritesSectionProps) {
  const favPage = usePagination(favoriteSystems, pageSize);
  const showAdminControls = role === "admin";

  const containerClass = `
    grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-8
    p-4 sm:p-8 border-2 rounded-lg transition-all duration-300 min-h-[150px] relative
    ${isOverFavorites && draggingSource === "list"
      ? "border-green-500 bg-green-50 dark:bg-green-900/20 scale-[1.02] shadow-xl ring-2 ring-green-400"
      : isDragging && draggingSource === "list"
        ? "border-blue-400 bg-blue-50/50 dark:bg-blue-900/10"
        : "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50"
    }
  `;

  if (!show) return null;

  return (
    <div className="mb-12 relative">
      <h3 className="text-xl font-semibold mb-4 text-yellow-600 dark:text-yellow-500 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
        <Star className="h-6 w-6" fill="currentColor" />
        Favorite Systems
      </h3>

      <div ref={favoritesContainerRef} className={viewMode === "grid" ? containerClass : "mt-4 pb-8"}>
        {/* Drag hint overlays (grid only) */}
        {viewMode === "grid" && isDragging && draggingSource === "list" && !isOverFavorites && favoriteSystems.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 opacity-60">
            <p className="text-blue-500 font-medium flex items-center gap-2">
              <Move className="animate-bounce" /> Drag here to add
            </p>
          </div>
        )}
        {viewMode === "grid" && isOverFavorites && draggingSource === "list" && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
              <ArrowDownToLine className="animate-bounce" /> Release to Add!
            </p>
          </div>
        )}

        {/* GRID VIEW */}
        {viewMode === "grid" ? (
          <>
            <div
              ref={favoritesDropZoneRef}
              className={`
                contents
                ${isDragging && draggingSource === "list"
                  ? isOverFavorites
                    ? "ring-4 ring-green-400 ring-opacity-50"
                    : "ring-2 ring-blue-300 ring-opacity-30"
                  : ""}
              `}
            >
              {isLoading
                ? [...Array(isMobile ? 2 : 4)].map((_, i) => (
                    <div key={i} className="h-full"><SkeletonCard /></div>
                  ))
                : favPage.paginatedItems.map((system) => (
                    <motion.div
                      key={`fav-${system.id}`}
                      layout
                      drag={!isMobile}
                      dragSnapToOrigin
                      dragElastic={0}
                      dragMomentum={false}
                      dragTransition={DRAG_TRANSITION}
                      whileDrag={{ scale: 1.05, zIndex: 100, opacity: 0.9, cursor: "grabbing" }}
                      whileHover={{ scale: 1.02, cursor: "grab" }}
                      onDragStart={onDragStart}
                      onDrag={onDrag}
                      onDragEnd={(e, info) => onDragEnd(e, info, system.id, "favorites")}
                      onClickCapture={onDragClick}
                      className="h-full relative"
                    >
                      <div className="h-full pointer-events-auto">
                        <SystemCard
                          system={system}
                          onEdit={canEditSystem(system, currentUserId, role) ? () => onEditSystem(system as System) : undefined}
                          onDelete={
                            canEditSystem(system, currentUserId, role) && !system.id.toString().startsWith("module_")
                              ? () => onDeleteSystem(system)
                              : undefined
                          }
                          onToggleFavorite={onToggleFavorite}
                          showActions={showAdminControls || canEditSystem(system, currentUserId, role)}
                        />
                      </div>
                    </motion.div>
                  ))}
            </div>
            
            {/* Fixed Pagination Wrapper */}
{!isLoading && favoriteSystems.length > 0 && (
  <div className="col-span-full mt-6">
    {isMobile ? (
      <DottedPaginationControls
        page={favPage.page}
        totalPages={favPage.totalPages}
        onPrev={() => favPage.setPage((p) => p - 1)}
        onNext={() => favPage.setPage((p) => p + 1)}
      />
    ) : (
      <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <PaginationControls
          page={favPage.page}
          totalPages={favPage.totalPages}
          onPrev={() => favPage.setPage((p) => p - 1)}
          onNext={() => favPage.setPage((p) => p + 1)}
          totalItems={favoriteSystems.length}
          pageSize={pageSize}
        />
      </div>
    )}
  </div>
)}
          </>
        ) : (
          /* LIST VIEW */
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden mb-8">
            <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
              <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                  <tr className="align-middle">
                    <th className="px-6 py-3">App Name</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">URL</th>
                    <th className="px-6 py-3 text-center">Favorite</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {favPage.paginatedItems.map((system) => (
                    <tr key={`fav-list-${system.id}`} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 align-middle">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle whitespace-nowrap">
                        {system.title}
                      </td>
                      <td className="px-6 py-4 align-middle whitespace-nowrap">
                        <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300">
                          {formatStatusText(system.rawStatus)}
                        </span>
                      </td>
                      <td className="px-6 py-4 align-middle whitespace-nowrap">
                        <a href={system.url} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                          {system.url}
                        </a>
                      </td>
                      <td className="px-6 py-4 text-center align-middle whitespace-nowrap">
                        <button onClick={() => onToggleFavorite(system.id, false)} className="text-yellow-500">
                          <Star size={16} fill="currentColor" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationControls
              page={favPage.page}
              totalPages={favPage.totalPages}
              onPrev={() => favPage.setPage((p) => p - 1)}
              onNext={() => favPage.setPage((p) => p + 1)}
              totalItems={favoriteSystems.length}
              pageSize={pageSize}
            />
          </div>
        )}
      </div>
    </div>
  );
}