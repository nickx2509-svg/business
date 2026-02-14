// src/components/modals/task-dispatcher.tsx
"use client";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useTaskModal } from "@/hook/use-task-query";

import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import AdminTaskCreate from "../dashboard/AdminTaskCreate";
import ManagerCreateTask from "../manager/ManagerCreateTask";
import EmployeeCreateTask from "../employee/EmployeeCreateTask";

export default function TaskDispatcher({ role }: { role: string }) {
  const { isOpen, closeTask } = useTaskModal();

  return (
    <Dialog open={isOpen} onOpenChange={closeTask}>
      <DialogContent className="bg-yellow-200  text-white max-w-2xl p-0 overflow-hidden">
        <VisuallyHidden>
          <DialogTitle>Mission Dispatch</DialogTitle>
        </VisuallyHidden>

        {/* ROLE LOGIC */}
        {role === "ADMIN" ? (
          <AdminTaskCreate />
        ) : role === "MANAGER" ? (
          <ManagerCreateTask />
        ) : (
          <EmployeeCreateTask />
        )}
      </DialogContent>
    </Dialog>
  );
}
