"use client";

import { RefObject } from "react";
import { FolderOpen, ArrowDownToLine, Edit, Trash2 } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { System } from "@/src/types/system";
import ComingSoonCard from "@/components/ComingSoonCard";
import { ICON_MAP } from "@/src/lib/icons";
import { PaginationControls, DottedPaginationControls, usePagination } from "./SystemAccessPagination";
import { ExtendedSystem, SystemAccessRole } from "@/src/hooks/useSystemAccess";

const DRAG_TRANSITION = { bounceStiffness: 600, bounceDamping: 20 };
const SCROLLBAR_STYLES =
  "[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:black/50 [&::-webkit-scrollbar-thumb]:rounded-full";

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

interface SystemAccessInactiveSectionProps {
  role: SystemAccessRole;
  inactiveSystems: ExtendedSystem[];
  isLoading: boolean;
  isMobile: boolean;
  viewMode: "grid" | "list";
  isDragging: boolean;
  draggingSource: string | null;
  isOverInactive: boolean;
  inactiveSectionRef: RefObject<HTMLDivElement>;
  pageSize: number;
  onEditSystem: (system: System) => void;
  onDeleteSystem: (system: ExtendedSystem) => void;
  onDragStart: () => void;
  onDrag: (e: any, info: any) => void;
  onDragEnd: (e: any, info: any, id: string, source: "inactive") => void;
  onDragClick: (e: React.MouseEvent) => void;
}

export function SystemAccessInactiveSection({
  role,
  inactiveSystems,
  isLoading,
  isMobile,
  viewMode,
  isDragging,
  draggingSource,
  isOverInactive,
  inactiveSectionRef,
  pageSize,
  onEditSystem,
  onDeleteSystem,
  onDragStart,
  onDrag,
  onDragEnd,
  onDragClick,
}: SystemAccessInactiveSectionProps) {
  const inactivePage = usePagination(inactiveSystems, pageSize);

  // Only admin sees this section
  if (role !== "admin") return null;

  const fromListOrMaintenance =
    draggingSource === "list" || draggingSource === "maintenance" || draggingSource === "scheduled";

  const zoneClass = `
    border-2 rounded-lg transition-all duration-300 min-h-[200px] relative
    ${viewMode === "list" ? "p-0 border-0 bg-transparent" : "p-4 sm:p-8"}
    ${isOverInactive && fromListOrMaintenance && role === "admin"
      ? "border-red-600 bg-red-50/70 dark:bg-red-950/30 scale-[1.02] shadow-2xl ring-2 ring-red-400"
      : isDragging && fromListOrMaintenance
        ? "border-red-400 dark:border-red-600 bg-red-50/30 dark:bg-red-900/20"
        : "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40"
    }
  `;

  return (
    <div className="mb-12">
      <motion.div
        ref={inactiveSectionRef}
        className="w-full"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
      >
        <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
          Inactive Systems
        </h3>

        <div className={zoneClass}>
          {/* Drag overlays */}
          {isOverInactive && (draggingSource === "maintenance" || draggingSource === "scheduled") && role === "admin" && viewMode === "grid" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <p className="text-red-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-red-200">
                <ArrowDownToLine className="animate-bounce" /> Release to Deactivate!
              </p>
            </div>
          )}
          {isOverInactive && draggingSource === "list" && role === "admin" && viewMode === "grid" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <p className="text-gray-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-gray-200">
                <ArrowDownToLine className="animate-bounce" /> Release to Mark as Inactive!
              </p>
            </div>
          )}

          {/* Empty state */}
          {inactiveSystems.length === 0 && !isLoading && !isDragging && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FolderOpen className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500 dark:text-gray-400 text-base font-medium">No inactive systems yet</p>
              <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">Drag systems here to deactivate them</p>
            </div>
          )}

          {/* GRID VIEW */}
          {viewMode === "grid" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0">
                {inactivePage.paginatedItems.map((system) => {
                  const IconComponent = ICON_MAP[system.icon_name] || ICON_MAP["Headphones"];
                  return (
                    <div key={system.id} className="h-full">
                      <motion.div
                        className="relative group h-full"
                        drag={!isMobile}
                        dragSnapToOrigin
                        dragElastic={0}
                        dragMomentum={false}
                        dragTransition={DRAG_TRANSITION}
                        whileDrag={{ scale: 1.05, zIndex: 100, opacity: 0.9, cursor: "grabbing" }}
                        whileHover={{ scale: 1.02, cursor: "grab" }}
                        onDragStart={onDragStart}
                        onDrag={onDrag}
                        onDragEnd={(e, info) => onDragEnd(e, info, system.id, "inactive")}
                        onClickCapture={onDragClick}
                      >
                        <ComingSoonCard
                          icon={<IconComponent className="w-6 h-6" />}
                          iconBg="bg-gray-400"
                          title={system.title}
                          description={system.description}
                          scheduledDate="Inactive"
                          badgeText="Inactive"
                          isAdmin={true}
                          iconUrl={system.iconUrl}
                        />
                        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-1 z-20">
                          <button
                            onClick={(e) => { e.stopPropagation(); onEditSystem(system as System); }}
                            className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors shadow-sm cursor-pointer z-30"
                            title="Edit System"
                            style={{ width: "36px", height: "36px" }}
                          >
                            <Edit size={18} />
                          </button>
                          {!system.id.toString().startsWith("module_") && (
                            <button
                              onClick={(e) => { e.stopPropagation(); onDeleteSystem(system); }}
                              className="flex items-center justify-center p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50 transition-colors shadow-sm cursor-pointer z-30"
                              title="Delete System"
                              style={{ width: "36px", height: "36px" }}
                            >
                              <Trash2 size={18} />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  );
                })}
              </div>
{inactiveSystems.length > 0 && (
  <div className="col-span-full mt-6">
    {isMobile ? (
      <DottedPaginationControls
        page={inactivePage.page}
        totalPages={inactivePage.totalPages}
        onPrev={() => inactivePage.setPage((p) => p - 1)}
        onNext={() => inactivePage.setPage((p) => p + 1)}
      />
    ) : (
      <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <PaginationControls
          page={inactivePage.page}
          totalPages={inactivePage.totalPages}
          onPrev={() => inactivePage.setPage((p) => p - 1)}
          onNext={() => inactivePage.setPage((p) => p + 1)}
          totalItems={inactiveSystems.length}
          pageSize={pageSize}
        />
      </div>
    )}
  </div>
)}
            </>
          ) : (
            /* LIST VIEW */
            <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
                <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                  <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    <tr className="align-middle">
                      <th className="px-6 py-3">App Name</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3">Info</th>
                      <th className="px-6 py-3">Description</th>
                      {role === "admin" && <th className="px-6 py-3 text-center">Actions</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {inactivePage.paginatedItems.map((system) => (
                      <tr key={system.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 align-middle">
                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white align-middle">
                          <div className="flex items-center gap-2">
                            {system.title}
                            {system.is_personal && (
                              <span className="text-xs px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                                Personal
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 align-middle">
                          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                            Inactive
                          </span>
                        </td>
                        <td className="px-6 py-4 align-middle text-gray-500">System Inactive</td>
                        <td className="px-6 py-4 truncate max-w-xs align-middle">{system.description}</td>
                        {role === "admin" && (
                          <td className="px-6 py-4 text-center align-middle">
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
                    ))}
                  </tbody>
                </table>
              </div>
              <PaginationControls
                page={inactivePage.page}
                totalPages={inactivePage.totalPages}
                onPrev={() => inactivePage.setPage((p) => p - 1)}
                onNext={() => inactivePage.setPage((p) => p + 1)}
                totalItems={inactiveSystems.length}
                pageSize={pageSize}
              />
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
