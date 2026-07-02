"use client";

import axios from "axios";
import { useState } from "react";

export function useTaskFiles() {
  const [loading, setLoading] = useState(false);

  async function getFiles(taskId: string) {
    setLoading(true);

    try {
      const res = await axios.get(`/api/tasks/${taskId}/files`);

      return res.data.files;
    } finally {
      setLoading(false);
    }
  }

  async function uploadFile(taskId: string, file: File) {
    const formData = new FormData();

    formData.append("file", file);

    const res = await axios.post(`/api/tasks/${taskId}/files/upload`, formData);

    return res.data;
  }

  return {
    getFiles,
    uploadFile,
    loading,
  };
}
