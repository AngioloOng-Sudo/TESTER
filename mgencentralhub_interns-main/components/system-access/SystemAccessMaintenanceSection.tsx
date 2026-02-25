"use client";

import { RefObject } from "react";
import { CalendarClock, ArrowDownToLine, Edit, Trash2 } from "lucide-react";
import { motion, Variants } from "framer-motion";
import { System } from "@/src/types/system";
import ComingSoonCard from "@/components/ComingSoonCard";
import { ICON_MAP } from "@/src/lib/icons";
import { PaginationControls, DottedPaginationControls, usePagination } from "./SystemAccessPagination";
import { SkeletonCard } from "./SystemAccessSkeletons";
import { ExtendedSystem, SystemAccessRole } from "@/src/hooks/useSystemAccess";

const DRAG_TRANSITION = { bounceStiffness: 600, bounceDamping: 20 };
const SCROLLBAR_STYLES =
  "[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-100 dark:[&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:black/50 [&::-webkit-scrollbar-thumb]:rounded-full";

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

interface SystemAccessMaintenanceSectionProps {
  role: SystemAccessRole;
  maintenanceSystems: ExtendedSystem[];
  scheduledSystems: ExtendedSystem[];
  isLoading: boolean;
  isMobile: boolean;
  viewMode: "grid" | "list";
  isDragging: boolean;
  draggingSource: string | null;
  isOverMaintenance: boolean;
  maintenanceSectionRef: RefObject<HTMLDivElement>;
  pageSize: number;
  onEditSystem: (system: System) => void;
  onDeleteSystem: (system: ExtendedSystem) => void;
  onDragStart: (source: "maintenance" | "scheduled") => void;
  onDrag: (e: any, info: any) => void;
  onDragEnd: (e: any, info: any, id: string, source: "maintenance" | "scheduled") => void;
  onDragClick: (e: React.MouseEvent) => void;
}

export function SystemAccessMaintenanceSection({
  role,
  maintenanceSystems,
  scheduledSystems,
  isLoading,
  isMobile,
  viewMode,
  isDragging,
  draggingSource,
  isOverMaintenance,
  maintenanceSectionRef,
  pageSize,
  onEditSystem,
  onDeleteSystem,
  onDragStart,
  onDrag,
  onDragEnd,
  onDragClick,
}: SystemAccessMaintenanceSectionProps) {
  const unavailableSystems = [...maintenanceSystems, ...scheduledSystems];
  const unavailablePage = usePagination(unavailableSystems, pageSize);

  const fromListOrInactive = draggingSource === "list" || draggingSource === "inactive";

  const zoneClass = `
    border-2 rounded-lg transition-all duration-300 min-h-[200px] relative
    ${viewMode === "list" ? "p-0 border-0 bg-transparent" : "p-4 sm:p-8"}
    ${isOverMaintenance && fromListOrInactive && role === "admin"
      ? "border-orange-600 bg-orange-50/70 dark:bg-orange-950/30 scale-[1.02] shadow-2xl ring-2 ring-orange-400"
      : isDragging && fromListOrInactive
        ? "border-orange-400 dark:border-orange-600 bg-orange-50/30 dark:bg-orange-900/20"
        : "border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/40"
    }
  `;

  return (
    <div className="mb-12">
      <motion.div
        ref={maintenanceSectionRef}
        className="w-full"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={sectionVariants}
      >
        <h3 className="text-xl font-semibold mb-6 text-gray-900 dark:text-gray-100 flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-2 text-center sm:text-left">
          Unavailable Systems
        </h3>

        <div className={zoneClass}>
          {/* Drag overlays */}
          {isOverMaintenance && draggingSource === "inactive" && role === "admin" && viewMode === "grid" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <p className="text-orange-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-orange-200">
                <ArrowDownToLine className="animate-bounce" /> Release to Move to Maintenance!
              </p>
            </div>
          )}
          {isOverMaintenance && draggingSource === "list" && role === "admin" && viewMode === "grid" && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
              <p className="text-red-600 font-bold text-lg flex items-center gap-2 bg-white/95 dark:bg-gray-900/95 px-6 py-3 rounded-full shadow-lg border border-red-200">
                <ArrowDownToLine className="animate-bounce" /> Release to Mark as Maintenance!
              </p>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : unavailableSystems.length > 0 ? (
            viewMode === "grid" ? (
              // GRID VIEW
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 pb-4 md:pb-0">
                  {unavailablePage.paginatedItems.map((system) => {
                    const IconComponent = ICON_MAP[system.icon_name] || ICON_MAP["Headphones"];
                    const isScheduled = system.rawStatus === "scheduled";
                    const source = isScheduled ? "scheduled" : "maintenance";
                    return (
                      <div key={system.id} className="h-full">
                        {role !== "admin" ? (
                          <ComingSoonCard
                            icon={<IconComponent className="w-6 h-6" />}
                            iconBg="bg-gray-400"
                            title={system.title}
                            description={system.description}
                            // AFTER — dynamic based on rawStatus
                            scheduledDate={system.comingSoonDate || "TBA"}
                            badgeText={
                              system.rawStatus === "maintenance"
                                ? system.status_custom_label || "Unavailable"
                                : system.rawStatus === "scheduled"
                                  ? "Coming Soon"
                                  : system.status_custom_label || "Unavailable"
                            }
                            isAdmin={false}
                            iconUrl={system.iconUrl}
                            statusCustomLabel={system.status_custom_label || ""}
                            statusDescription={system.status_description || ""}
                          />
                        ) : (
                          <motion.div
                            className={`relative group h-full ${role === "admin" ? "cursor-pointer" : "cursor-not-allowed"}`}
                            drag={!isMobile}
                            dragSnapToOrigin
                            dragElastic={0}
                            dragMomentum={false}
                            dragTransition={DRAG_TRANSITION}
                            whileDrag={{ scale: 1.05, zIndex: 100, opacity: 0.9, cursor: "grabbing" }}
                            onDragStart={() => onDragStart(source)}
                            onDrag={onDrag}
                            onDragEnd={(e, info) => onDragEnd(e, info, system.id, source)}
                            onClickCapture={onDragClick}
                          >
                            <ComingSoonCard
                              icon={<IconComponent className="w-6 h-6" />}
                              iconBg={isScheduled ? system.color : "bg-gray-400"}
                              title={system.title}
                              description={system.description}
                              // AFTER — dynamic based on rawStatus
                              scheduledDate={system.comingSoonDate || "TBA"}
                              badgeText={
                                system.rawStatus === "maintenance"
                                  ? system.status_custom_label || "Unavailable"
                                  : system.rawStatus === "scheduled"
                                    ? "Coming Soon"
                                    : system.status_custom_label || "Unavailable"
                              }
                              isAdmin={true}
                              iconUrl={system.iconUrl}
                              statusCustomLabel={system.status_custom_label || ""}
                              statusDescription={system.status_description || ""}
                            />
                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex gap-1 z-20">
                              <button
                                onClick={(e) => { e.stopPropagation(); onEditSystem(system as System); }}
                                className="flex items-center justify-center p-2 rounded-lg bg-yellow-100 text-yellow-700 hover:bg-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:hover:bg-yellow-900/50 transition-colors shadow-sm cursor-pointer z-30"
                                title="Edit Status"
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
                        )}
                      </div>
                    );
                  })}
                </div>
{unavailableSystems.length > 0 && (
  <div className="col-span-full mt-6">
    {isMobile ? (
      <DottedPaginationControls
        page={unavailablePage.page}
        totalPages={unavailablePage.totalPages}
        onPrev={() => unavailablePage.setPage((p) => p - 1)}
        onNext={() => unavailablePage.setPage((p) => p + 1)}
      />
    ) : (
      <div className="rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm">
        <PaginationControls
          page={unavailablePage.page}
          totalPages={unavailablePage.totalPages}
          onPrev={() => unavailablePage.setPage((p) => p - 1)}
          onNext={() => unavailablePage.setPage((p) => p + 1)}
          totalItems={unavailableSystems.length}
          pageSize={pageSize}
        />
      </div>
    )}
  </div>
)}
              </>
            ) : (
              // LIST VIEW
              <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className={`overflow-x-auto ${SCROLLBAR_STYLES}`}>
                  <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
                    <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                      <tr className="align-middle">
                        <th className="px-6 py-3">App Name</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Date/Info</th>
                        <th className="px-6 py-3">Description</th>
                        {role === "admin" && <th className="px-6 py-3 text-center">Actions</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                      {unavailablePage.paginatedItems.map((system) => {
                        const isMaintenance = system.rawStatus === "maintenance" || system.status === "others";
                        return (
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
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${isMaintenance
                                ? "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                : "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                                }`}>
                                {isMaintenance ? "Unavailable" : "Coming Soon"}
                              </span>
                            </td>
                            <td className="px-6 py-4 align-middle text-gray-500">
                              {isMaintenance ? (
                                system.status_description || system.status_custom_label || "Under Maintenance"
                              ) : (
                                <div className="flex items-center gap-2">
                                  <CalendarClock size={16} className="text-blue-500" />
                                  {system.comingSoonDate || "TBA"}
                                </div>
                              )}
                            </td>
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
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <PaginationControls
                  page={unavailablePage.page}
                  totalPages={unavailablePage.totalPages}
                  onPrev={() => unavailablePage.setPage((p) => p - 1)}
                  onNext={() => unavailablePage.setPage((p) => p + 1)}
                  totalItems={unavailableSystems.length}
                  pageSize={pageSize}
                />
              </div>
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <CalendarClock className="h-10 w-10 text-gray-400 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 text-sm italic">
                No systems under maintenance...
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
