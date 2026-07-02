"use client";

import axios from "axios";
import { toast } from "sonner";

export function useManagerProjectActions() {
  // async function archiveProject(projectId: string) {
  //   try {
  //     const res = await axios.patch(
  //       `/api/manager/project/${projectId}/archive`
  //     );

  //     toast.success(res.data.message);

  //     return true;
  //   } catch (error: any) {
  //     toast.error(
  //       error.response?.data?.message || "Archive failed"
  //     );

  //     return false;
  //   }
  // }

  async function deleteProject(projectId: string) {
    try {
      const res = await axios.delete(
        `/api/manager/project/${projectId}/delete`,
      );

      toast.success(res.data.message);

      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Delete failed");

      return false;
    }
  }

  return {
    // archiveProject,
    deleteProject,
  };
}
