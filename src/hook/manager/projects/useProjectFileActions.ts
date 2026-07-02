"use client";

import axios from "axios";
import { toast } from "sonner";

export function useProjectFileActions() {
  async function uploadFile(projectId: string, formData: FormData) {
    try {
      const res = await axios.post(
        `/api/manager/project/${projectId}/files`,
        formData,
      );

      toast.success(res.data.message);

      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Upload failed");

      return false;
    }
  }

  async function addLink(projectId: string, formData: FormData) {
    try {
      const res = await axios.post(
        `/api/manager/project/${projectId}/files`,
        formData,
      );

      toast.success(res.data.message);

      return true;
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to add link");

      return false;
    }
  }

  return {
    uploadFile,
    addLink,
  };
}
