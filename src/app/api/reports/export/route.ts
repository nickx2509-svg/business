import { NextRequest, NextResponse } from "next/server";

import connectDB from "../../../../lib/db";

import { auth } from "../../../../auth";

import Project from "../../../../model/project.model";

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const body = await req.json();

    const { format, reportId } = body;

    // GET REPORT

    const report = await Project.findById(reportId).lean();

    if (!report) {
      return NextResponse.json(
        {
          message: "Report not found",
        },
        {
          status: 404,
        },
      );
    }

    // =========================================
    // CSV
    // =========================================

    if (format === "CSV") {
      const csv = `
Title,Description
${report.title},${report.description}
      `;

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv",

          "Content-Disposition": `attachment; filename="report.csv"`,
        },
      });
    }

    // =========================================
    // PDF
    // =========================================

    if (format === "PDF") {
      // LATER:
      // real pdf generation

      const fakePdf = `
        REPORT PDF

        ${report.title}
      `;

      return new Response(fakePdf, {
        headers: {
          "Content-Type": "application/pdf",

          "Content-Disposition": `attachment; filename="report.pdf"`,
        },
      });
    }

    // =========================================
    // EXCEL
    // =========================================

    if (format === "Excel") {
      const fakeExcel = `
        REPORT EXCEL

        ${report.title}
      `;

      return new Response(fakeExcel, {
        headers: {
          "Content-Type": "application/vnd.ms-excel",

          "Content-Disposition": `attachment; filename="report.xlsx"`,
        },
      });
    }

    return NextResponse.json(
      {
        message: "Invalid format",
      },
      {
        status: 400,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
