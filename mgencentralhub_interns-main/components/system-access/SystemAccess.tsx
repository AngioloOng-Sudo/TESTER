"use client";

import { useCallback } from "react";
import { motion, Variants } from "framer-motion";
import { System } from "@/src/types/system";
import SystemStatsCards from "@/components/SystemStatsCards";

import { useSystemAccess, ExtendedSystem } from "@/src/hooks/useSystemAccess";
import { SystemAccessControls } from "./SystemAccessControls";
import { SystemAccessFilters } from "./SystemAccessFilters";
import { SystemAccessFavoritesSection } from "./SystemAccessFavoritesSection";
import { SystemAccessActiveSection } from "./SystemAccessActiveSection";
import { SystemAccessInactiveSection } from "./SystemAccessInactiveSection";
import { SystemAccessMaintenanceSection } from "./SystemAccessMaintenanceSection";
import { SystemAccessModals } from "./SystemAccessModals";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const sectionVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const LIST_PAGE_SIZE = 5;
const MOBILE_GRID_PAGE_SIZE = 2;
const DESKTOP_GRID_PAGE_SIZE = 8; // Add this line

export interface SystemAccessProps {
  role: "admin" | "employee" | "it_employee" | "hr_employee";
  currentUserId?: number;
  userDepartment?: string | null;
  onEditSystem?: (system: System) => void;
  onDeleteSystem?: (id: string) => void;
  refreshTrigger?: number;
  onToggleFavorite?: (id: string, isFavorite: boolean) => void;
  onModuleToggle?: (moduleCode: string, isActive: boolean) => void;
  onOpenAddModal: () => void;
}

export default function SystemAccess({
  role,
  currentUserId,
  userDepartment,
  refreshTrigger,
  onToggleFavorite: onToggleFavoriteCallback,
  onOpenAddModal,
  onModuleToggle,
}: SystemAccessProps) {
  const ctx = useSystemAccess({
    role,
    currentUserId,
    userDepartment,
    refreshTrigger,
    onToggleFavoriteCallback,
    onModuleToggle,
  });

  const getPageSize = useCallback(
    (totalItems: number) => {
      if (ctx.viewMode === "list") return LIST_PAGE_SIZE;
      if (ctx.isMobile) return MOBILE_GRID_PAGE_SIZE;
      return DESKTOP_GRID_PAGE_SIZE; // <-- Changed this to cap desktop grid at 8
    },
    [ctx.viewMode, ctx.isMobile]
  );

  const handleDragClick = (e: React.MouseEvent) => {
    if (ctx.isDragging) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleEditSystem = (system: System) => ctx.handleEditSystem(system);
  const handleDeleteSystem = (system: ExtendedSystem) =>
    ctx.setDeleteTarget(system);

  return (
    <>
      {/* ── data-tour="system-grid" wraps the whole section ── */}
      <motion.section
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        data-tour="system-grid"
      >
        {/* Stats ── data-tour="stats-cards" */}
        <motion.div variants={sectionVariants} data-tour="stats-cards">
          <SystemStatsCards
            analytics={ctx.analytics}
            isLoading={ctx.isLoading}
          />
        </motion.div>

        {/* Favourites ── data-tour="favorites-section" */}
        <motion.div variants={sectionVariants} data-tour="favorites-section">
          <SystemAccessFavoritesSection
            role={role}
            currentUserId={currentUserId}
            favoriteSystems={ctx.favoriteSystems}
            isLoading={ctx.isLoading}
            isMobile={ctx.isMobile}
            viewMode={ctx.viewMode}
            isDragging={ctx.isDragging}
            draggingSource={ctx.draggingSource}
            isOverFavorites={ctx.isOverFavorites}
            show={ctx.shouldShowFavorites}
            favoritesContainerRef={ctx.favoritesContainerRef}
            favoritesDropZoneRef={ctx.favoritesDropZoneRef}
            pageSize={getPageSize(ctx.favoriteSystems.length)}
            onToggleFavorite={ctx.handleToggleFavorite}
            onEditSystem={handleEditSystem}
            onDeleteSystem={handleDeleteSystem}
            onDragStart={() => {
              ctx.setIsDragging(true);
              ctx.setDraggingSource("favorites");
            }}
            onDrag={ctx.handleDrag}
            onDragEnd={(e, info, id) =>
              ctx.handleDragEnd(e, info, id, "favorites")
            }
            onDragClick={handleDragClick}
          />
        </motion.div>

        {/* Header row: title + controls ── data-tour="system-controls" */}
        <motion.div
          className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4 sm:gap-0"
          variants={sectionVariants}
          data-tour="system-controls"
        >
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 text-center sm:text-left">
            System Access
          </h2>
          <SystemAccessControls
            role={role}
            viewMode={ctx.viewMode}
            onViewModeChange={ctx.setViewMode}
            onAddSystem={() => ctx.setShowAdminModal(true)}
            onAddPersonalSystem={() => ctx.setShowPersonalModal(true)}
          />
        </motion.div>

        {/* Filters ── data-tour="system-filters" */}
        <motion.div variants={sectionVariants} data-tour="system-filters">
          <SystemAccessFilters
            isLoading={ctx.isLoading}
            filtersForDisplay={ctx.filtersForDisplay}
            activeFilter={ctx.activeFilter}
            onFilterChange={ctx.setActiveFilter}
            showExtraFilters={ctx.showExtraFilters}
            onToggleExtraFilters={() => ctx.setShowExtraFilters((p) => !p)}
            maxExtraVisible={ctx.maxExtraVisible}
            setMaxExtraVisible={ctx.setMaxExtraVisible}
            role={role}
            filtersRowRef={ctx.filtersRowRef}
            filtersMeasureRef={ctx.filtersMeasureRef}
          />
        </motion.div>

        {/* Active systems */}
        <SystemAccessActiveSection
          role={role}
          currentUserId={currentUserId}
          activeSystems={ctx.activeSystems}
          isLoading={ctx.isLoading}
          isMobile={ctx.isMobile}
          viewMode={ctx.viewMode}
          isDragging={ctx.isDragging}
          draggingSource={ctx.draggingSource}
          isOverMainList={ctx.isOverMainList}
          mainListRef={ctx.mainListRef}
          pageSize={getPageSize(ctx.activeSystems.length)}
          onToggleFavorite={ctx.handleToggleFavorite}
          onEditSystem={handleEditSystem}
          onDeleteSystem={handleDeleteSystem}
          onDragStart={() => {
            ctx.setIsDragging(true);
            ctx.setDraggingSource("list");
          }}
          onDrag={ctx.handleDrag}
          onDragEnd={(e, info, id) => ctx.handleDragEnd(e, info, id, "list")}
          onDragClick={handleDragClick}
        />

        {/* Inactive (admin only) */}
        <SystemAccessInactiveSection
          role={role}
          inactiveSystems={ctx.inactiveSystems}
          isLoading={ctx.isLoading}
          isMobile={ctx.isMobile}
          viewMode={ctx.viewMode}
          isDragging={ctx.isDragging}
          draggingSource={ctx.draggingSource}
          isOverInactive={ctx.isOverInactive}
          inactiveSectionRef={ctx.inactiveSectionRef}
          pageSize={getPageSize(ctx.inactiveSystems.length)}
          onEditSystem={handleEditSystem}
          onDeleteSystem={handleDeleteSystem}
          onDragStart={() => {
            ctx.setIsDragging(true);
            ctx.setDraggingSource("inactive");
          }}
          onDrag={ctx.handleDrag}
          onDragEnd={(e, info, id) =>
            ctx.handleDragEnd(e, info, id, "inactive")
          }
          onDragClick={handleDragClick}
        />

        {/* Maintenance / Coming Soon */}
        <SystemAccessMaintenanceSection
          role={role}
          maintenanceSystems={ctx.maintenanceSystems}
          scheduledSystems={ctx.scheduledSystems}
          isLoading={ctx.isLoading}
          isMobile={ctx.isMobile}
          viewMode={ctx.viewMode}
          isDragging={ctx.isDragging}
          draggingSource={ctx.draggingSource}
          isOverMaintenance={ctx.isOverMaintenance}
          maintenanceSectionRef={ctx.maintenanceSectionRef}
          pageSize={getPageSize(
            [...ctx.maintenanceSystems, ...ctx.scheduledSystems].length
          )}
          onEditSystem={handleEditSystem}
          onDeleteSystem={handleDeleteSystem}
          onDragStart={(source) => {
            ctx.setIsDragging(true);
            ctx.setDraggingSource(source);
          }}
          onDrag={ctx.handleDrag}
          onDragEnd={(e, info, id, source) =>
            ctx.handleDragEnd(e, info, id, source)
          }
          onDragClick={handleDragClick}
        />
      </motion.section>

      {/* All modals */}
      <SystemAccessModals
        showAdminModal={ctx.showAdminModal}
        onCloseAdminModal={() => ctx.setShowAdminModal(false)}
        onCreateSystem={ctx.handleCreateSystem}
        showPersonalModal={ctx.showPersonalModal}
        onClosePersonalModal={() => ctx.setShowPersonalModal(false)}
        onCreatePersonalSystem={ctx.handleCreatePersonalSystem}
        isEditModalOpen={ctx.isEditModalOpen}
        selectedSystem={ctx.selectedSystem}
        onCloseEditModal={() => {
          ctx.setIsEditModalOpen(false);
          ctx.setSelectedSystem(null);
        }}
        onEditModule={ctx.handleEditModule}
        onEditPersonalSystem={ctx.handleEditPersonalSystem}
        onDeletePersonalSystem={ctx.handleDeletePersonalSystem}
        onEditSystemSubmit={ctx.handleEditSystemSubmit}
        onEditSystemDelete={ctx.handleEditSystemDelete}
        deleteTarget={ctx.deleteTarget}
        isDeleting={ctx.isDeleting}
        onCancelDelete={() => ctx.setDeleteTarget(null)}
        onConfirmDelete={async () => {
          if (!ctx.deleteTarget) return;
          ctx.setIsDeleting(true);
          try {
            await ctx.handleDeleteSystem(
              ctx.deleteTarget.id,
              ctx.deleteTarget.title
            );
          } finally {
            ctx.setIsDeleting(false);
            ctx.setDeleteTarget(null);
          }
        }}
      />
    </>
  );
}
