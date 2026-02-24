"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import AddSystemModal from "@/components/admin/AddSystemModal";
import AddPersonalSystemModal from "@/components/employee/AddPersonalSystemModal";
import EditSystemModal from "@/components/admin/EditSystemModal";
import EditModuleModal, { ModuleUpdateData } from "@/components/admin/EditModuleModal";
import EditPersonalSystemModal, {
  PersonalSystemUpdateData,
} from "@/components/employee/EditPersonalSystemModal";
import type { PersonalSystemSubmitData } from "@/components/employee/AddPersonalSystemModal";
import { ExtendedSystem } from "@/src/hooks/useSystemAccess";

interface SystemAccessModalsProps {
  // Add modals
  showAdminModal: boolean;
  onCloseAdminModal: () => void;
  onCreateSystem: (data: any) => Promise<void>;

  showPersonalModal: boolean;
  onClosePersonalModal: () => void;
  onCreatePersonalSystem: (data: PersonalSystemSubmitData) => Promise<void>;

  // Edit modals
  isEditModalOpen: boolean;
  selectedSystem: ExtendedSystem | null;
  onCloseEditModal: () => void;
  onEditModule: (module: ExtendedSystem, data: ModuleUpdateData) => Promise<void>;
  onEditPersonalSystem: (id: string, data: PersonalSystemUpdateData) => Promise<void>;
  onDeletePersonalSystem: (id: string) => Promise<void>;
  onEditSystemSubmit: (data: any) => Promise<void>;
  onEditSystemDelete: (id: string) => Promise<void>;

  // Delete confirmation
  deleteTarget: ExtendedSystem | null;
  isDeleting: boolean;
  onCancelDelete: () => void;
  onConfirmDelete: () => Promise<void>;
}

export function SystemAccessModals({
  showAdminModal,
  onCloseAdminModal,
  onCreateSystem,
  showPersonalModal,
  onClosePersonalModal,
  onCreatePersonalSystem,
  isEditModalOpen,
  selectedSystem,
  onCloseEditModal,
  onEditModule,
  onEditPersonalSystem,
  onDeletePersonalSystem,
  onEditSystemSubmit,
  onEditSystemDelete,
  deleteTarget,
  isDeleting,
  onCancelDelete,
  onConfirmDelete,
}: SystemAccessModalsProps) {
  return (
    <>
      {/* Add System (admin) */}
      {showAdminModal && (
        <AddSystemModal
          isOpen={showAdminModal}
          onClose={onCloseAdminModal}
          onSubmit={onCreateSystem}
        />
      )}

      {/* Add Personal System (employee) */}
      {showPersonalModal && (
        <AddPersonalSystemModal
          isOpen={showPersonalModal}
          onClose={onClosePersonalModal}
          onSubmit={onCreatePersonalSystem}
        />
      )}

      {/* Edit: Module */}
      {isEditModalOpen && selectedSystem && selectedSystem.id.startsWith("module_") && (
        <EditModuleModal
          isOpen={isEditModalOpen}
          module={selectedSystem}
          onClose={onCloseEditModal}
          onSubmit={(data) => onEditModule(selectedSystem, data)}
        />
      )}

      {/* Edit: Personal system */}
      {isEditModalOpen && selectedSystem?.is_personal && !selectedSystem.id.startsWith("module_") && (
        <EditPersonalSystemModal
          isOpen={isEditModalOpen}
          system={selectedSystem}
          onClose={onCloseEditModal}
          onSubmit={onEditPersonalSystem}
          onDelete={onDeletePersonalSystem}
        />
      )}

      {/* Edit: Regular system */}
      {isEditModalOpen && selectedSystem && !selectedSystem.is_personal && !selectedSystem.id.startsWith("module_") && (
        <EditSystemModal
          isOpen={isEditModalOpen}
          system={selectedSystem}
          onClose={onCloseEditModal}
          onSubmit={onEditSystemSubmit}
          onDelete={onEditSystemDelete}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && onCancelDelete()}>
        <DialogContent className="w-[95%] sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
          </DialogHeader>
          <div className="py-4 text-gray-700 dark:text-gray-200">
            Are you sure you want to delete{" "}
            <strong>{deleteTarget?.title}</strong>? This action cannot be undone.
          </div>
          <div className="flex flex-col sm:flex-row gap-2 justify-end mt-4">
            <Button variant="outline" disabled={isDeleting} onClick={onCancelDelete}>
              Cancel
            </Button>
            <Button variant="destructive" disabled={isDeleting} onClick={onConfirmDelete}>
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
