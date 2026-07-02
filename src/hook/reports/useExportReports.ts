"use client";

import { useState } from "react";

import axios from "axios";

export function useExportReports() {
  const [loading, setLoading] = useState(false);

  async function exportReport({
    reportId,
    format,
  }: {
    reportId: string;

    format: string;
  }) {
    try {
      setLoading(true);

      const res = await axios.post(
        "/api/reports/export",
        {
          reportId,
          format,
        },
        {
          responseType: "blob",
        },
      );

      // CREATE DOWNLOAD URL

      const url = window.URL.createObjectURL(new Blob([res.data]));

      // CREATE LINK

      const link = document.createElement("a");

      link.href = url;

      // FILE NAME

      link.setAttribute("download", `report.${format.toLowerCase()}`);

      document.body.appendChild(link);

      link.click();

      link.remove();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  return {
    exportReport,

    loading,
  };
}
