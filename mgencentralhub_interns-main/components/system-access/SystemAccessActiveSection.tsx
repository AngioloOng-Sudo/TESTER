"use client";

import { FolderOpen, ArrowDownToLine, Star, Edit, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { RefObject } from "react";
import { System } from "@/src/types/system";
import SystemCard from "@/components/SystemCard";
import { PaginationControls, DottedPaginationControls, usePagination } from "./SystemAccessPagination";
import { SkeletonCard, SkeletonListRow } from "./SystemAccessSkeletons";
import { ExtendedSystem, SystemAccessRole, canEditSystem } from "@/src/hooks/useSystemAccess";

const DRAG_TRANSITION = { bounceStiffness: 600, bounceDamping: 20 };
const SCROLLBAR_STYLES =
  "[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:black/50 [&::-webkit-scrollbar-thumb]:rounded-full";

const formatStatusText = (status: string): string =>
  status ? status.charAt(0).toUpperCase() + status.slice(1).toLowerCase() : "";

interface SystemAccessActiveSectionProps {
  role: SystemAccessRole;
  currentUserId?: number;
  activeSystems: ExtendedSystem[];
  isLoading: boolean;
  isMobile: boolean;
  viewMode: "grid" | "list";
  isDragging: boolean;
  draggingSource: string | null;
  isOverMainList: boolean;
  mainListRef: RefObject<HTMLDivElement>;
  pageSize: number;
  onToggleFavorite: (id: string, isFavorite: boolean) => void;
  onEditSystem: (system: System) => void;
  onDeleteSystem: (system: ExtendedSystem) => void;
  onDragStart: () => void;
  onDrag: (e: any, info: any) => void;
  onDragEnd: (e: any, info: any, id: string, source: "list") => void;
  onDragClick: (e: React.MouseEvent) => void;
}

export function SystemAccessActiveSection({
  role,
  currentUserId,
  activeSystems,
  isLoading,
  isMobile,
  viewMode,
  isDragging,
  draggingSource,
  isOverMainList,
  mainListRef,
  pageSize,
  onToggleFavorite,
  onEditSystem,
  onDeleteSystem,
  onDragStart,
  onDrag,
  onDragEnd,
  onDragClick,
}: SystemAccessActiveSectionProps) {
  const activePage = usePagination(activeSystems, pageSize);
  const showAdminControls = role === "admin";

  const canRemoveFromFav = draggingSource === "favorites";
  const canActivateFromOther =
    draggingSource === "maintenance" || draggingSource === "scheduled" || draggingSource === "inactive";

  const mainListClass = `
    p-4 sm:p-8 border-2 rounded-lg transition-all duration-300 min-h-[300px] relative
    ${isOverMainList && (canRemoveFromFav || canActivateFromOther)
      ? "border-green-500 bg-green-50 dark:bg-green-900/20 scale-[1.01] shadow-xl ring-2 ring-green-400"
      : isDragging && (canRemoveFromFav || canActivateFromOther)
        ? "border-blue-400 bg-blue-50/50 dark:bg-blue-900/10"
        : "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50"
    }
  `;

  return (
    <div className="mb-12">
      <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } } }}>
        {viewMode === "list" ? (
          // LIST VIEW
          <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
            <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
              {isLoading ? (
                <div className="p-4 space-y-2">
                  {[...Array(5)].map((_, i) => <SkeletonListRow key={i} />)}
                </div>
              ) : (
                <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                  <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    <tr className="align-middle">
                      <th className="px-6 py-3">App Name</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">URL</th>
                      <th className="px-6 py-3 text-center">Favorite</th>
                      {(showAdminControls || role === "employee") && (
                        <th className="px-6 py-3 text-center">Actions</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {activeSystems.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-8 text-center italic align-middle">
                          No active systems found in this category.
                        </td>
                      </tr>
                    ) : (
                      activePage.paginatedItems.map((system) => {
                        const canEdit = canEditSystem(system, currentUserId, role);
                        return (
                          <tr
                            key={system.id}
                            className="border-b border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors align-middle"
                          >
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {system.title}
                                {system.is_personal && (
                                  <span className="text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                    Personal
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 align-middle whitespace-nowrap">
                              <span className="px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300">
                                {formatStatusText(system.rawStatus)}
                              </span>
                            </td>
                            <td className="px-6 py-4 align-middle whitespace-nowrap">
                              <a
                                href={system.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                              >
                                {system.url}
                              </a>
                            </td>
                            <td className="px-6 py-4 text-center align-middle whitespace-nowrap">
                              <button
                                onClick={() => onToggleFavorite(system.id, !system.is_favorite)}
                                className={system.is_favorite
                                  ? "text-yellow-500"
                                  : "text-gray-400 hover:text-gray-600 dark:text-gray-600 dark:hover:text-gray-400"}
                              >
                                <Star size={16} fill={system.is_favorite ? "currentColor" : "none"} />
                              </button>
                            </td>
                            {(showAdminControls || canEdit) && (
                              <td className="px-6 py-4 align-middle whitespace-nowrap">
                                <div className="flex items-center justify-center gap-2">
                                  <button
                                    onClick={() => onEditSystem(system as System)}
                                    className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors"
                                    title="Edit System"
                                    style={{ width: "36px", height: "36px" }}
                                  >
                                    <Edit size={18} />
                                  </button>
                                  {!system.id.toString().startsWith("module_") && (
                                    <button
                                      onClick={() => onDeleteSystem(system)}
                                      className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors"
                                      title="Delete System"
                                      style={{ width: "36px", height: "36px" }}
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}
            </div>
            <PaginationControls
              page={activePage.page}
              totalPages={activePage.totalPages}
              onPrev={() => activePage.setPage((p) => p - 1)}
              onNext={() => activePage.setPage((p) => p + 1)}
              totalItems={activeSystems.length}
              pageSize={pageSize}
            />
          </div>
        ) : (
          // GRID VIEW
          <div>
            {isLoading ? (
              <div className="p-4 sm:p-8 border-2 border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(8)].map((_, i) => <SkeletonCard key={i} />)}
                </div>
              </div>
            ) : activeSystems.length === 0 && !isDragging ? (
              <div className="flex flex-col items-center justify-center py-12 border-2 border-gray-200 dark:border-gray-800 rounded-lg bg-gray-50 dark:bg-gray-900/50">
                <FolderOpen className="h-10 w-10 text-gray-400 mb-3" />
                <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                  No available systems in this category.
                </p>
              </div>
            ) : (
              <div ref={mainListRef} className={mainListClass}>
                {/* Drag-to-action overlays */}
                {isOverMainList && (draggingSource === "maintenance" || draggingSource === "scheduled") && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                      <ArrowDownToLine className="animate-bounce" /> Release to Activate!
                    </p>
                  </div>
                )}
                {isOverMainList && draggingSource === "favorites" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                      <ArrowDownToLine className="animate-bounce" /> Release to Remove!
                    </p>
                  </div>
                )}
                {isOverMainList && draggingSource === "inactive" && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                    <p className="text-green-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-green-200">
                      <ArrowDownToLine className="animate-bounce" /> Release to Activate!
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0">
                  {activePage.paginatedItems.map((system) => (
                    <motion.div
                      key={system.id}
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
                      onDragEnd={(e, info) => onDragEnd(e, info, system.id, "list")}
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

{activeSystems.length > 0 && (
  <div className="mt-4">
    {isMobile ? (
      <DottedPaginationControls
        page={activePage.page}
        totalPages={activePage.totalPages}
        onPrev={() => activePage.setPage((p) => p - 1)}
        onNext={() => activePage.setPage((p) => p + 1)}
      />
    ) : (
      <div className="rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-900 shadow-sm">
        <PaginationControls
          page={activePage.page}
          totalPages={activePage.totalPages}
          onPrev={() => activePage.setPage((p) => p - 1)}
          onNext={() => activePage.setPage((p) => p + 1)}
          totalItems={activeSystems.length}
          pageSize={pageSize}
        />
      </div>
    )}
  </div>
)}
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}
