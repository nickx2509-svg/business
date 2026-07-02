"use client";

import axios from "axios";
import { useState } from "react";

export function useTaskLinks() {
  const [loading, setLoading] = useState(false);

  async function getLinks(taskId: string) {
    setLoading(true);

    try {
      const res = await axios.get(`/api/tasks/${taskId}/links`);

      return res.data.links;
    } finally {
      setLoading(false);
    }
  }

  async function createLink(
    taskId: string,
    data: {
      title: string;
      url: string;
      type: string;
    },
  ) {
    const res = await axios.post(`/api/tasks/${taskId}/links`, data);

    return res.data;
  }

  async function deleteLink(linkId: string, taskId: string) {
    return axios.delete(`/api/tasks/${taskId}/links/${linkId}`);
  }

  return {
    loading,
    getLinks,
    createLink,
    deleteLink,
  };
}
