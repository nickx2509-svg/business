"use client";

import { useState } from "react";

import ReportFilter from "./ReportFilter";
import ReportTable from "./ReportTable";

import ExportReportModal from "./ExportReportModal";
import ExportLoader from "./ExportLoader";

import { useReports } from "../../../hook/reports/useReports";

import { useExportReports } from "../../../hook/reports/useExportReports";

function AdminReportPage() {
  // FILTERS

  const [filters, setFilters] = useState({
    type: "All Reports",

    status: "All Status",

    time: "All Time",

    search: "",
  });

  // SELECTED REPORT

  const [selectedReportId, setSelectedReportId] =
    useState<string | null>(null);

  // EXPORT MODAL

  const [openExportModal, setOpenExportModal] =
    useState(false);

  // REPORTS

  const {
    reports,
    loading,
    error,
  } = useReports(filters);

  // EXPORT

  const {
    exportReport,
    loading: exportLoading,
  } = useExportReports();

  // EXPORT GENERATE

  async function handleGenerateExport(
    format: string,
  ) {
    if (!selectedReportId) return;

    setOpenExportModal(false);

    await exportReport({
      reportId: selectedReportId,

      format,
    });
  }

  return (
    <div className="p-6 flex flex-col gap-8">
      {/* HEADER */}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[34px] font-semibold text-[#F5F3EF]">
            Reports
          </h1>

          <p className="text-[#7D7871] text-[14px] mt-2">
            Operational analytics and execution insights.
          </p>
        </div>

        <button
          onClick={() =>
            setOpenExportModal(true)
          }
          disabled={!selectedReportId}
          className="
            h-[46px]
            px-5

            rounded-[16px]

            bg-[#2D3442]

            border border-[#404B61]

            text-[#DCE4FF]
            text-[13px]
            font-medium

            disabled:opacity-40

            hover:bg-[#343C4D]

            transition-all
          "
        >
          Export Reports
        </button>
      </div>

      {/* FILTER */}

      <ReportFilter
        filters={filters}
        setFilters={setFilters}
      />

      {/* TABLE */}

      <ReportTable
        reports={reports}
        loading={loading}
        error={error}
        selectedReportId={
          selectedReportId
        }
        setSelectedReportId={
          setSelectedReportId
        }
        onExport={() =>
          setOpenExportModal(true)
        }
      />

      {/* EXPORT MODAL */}

      <ExportReportModal
        open={openExportModal}
        onClose={() =>
          setOpenExportModal(false)
        }
        onGenerate={
          handleGenerateExport
        }
      />

      {/* LOADER */}

      <ExportLoader
        open={exportLoading}
      />
    </div>
  );
}

export default AdminReportPage;
