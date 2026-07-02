import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import ProjectFiles from "../../../../../../components/Managers/my-projects/tabs/ProjectFiles";
import { uploadOnCloudinary } from "../../../../../../lib/cloudinary";
import projectLinkModel from "../../../../../../model/projectLink.model";
export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // ===========================
    // VERIFY PROJECT
    // ===========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
      approvalStatus: "APPROVED",
      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ===========================
    // SEARCH
    // ===========================

    const search = req.nextUrl.searchParams.get("search") || "";

    const filter: any = {
      companyId,
      projectId: project._id,
    };

    if (search.trim()) {
      filter.title = {
        $regex: search,
        $options: "i",
      };
    }

    // ===========================
    // FILES
    // ===========================

    const files = await ProjectFiles.find(filter)
      .populate("uploadedByUserId", "name image")
      .sort({
        createdAt: -1,
      });

    // ===========================
    // STATS
    // ===========================

    const totalFiles = files.filter((item) => item.type === "FILE").length;

    const totalLinks = files.filter((item) => item.type === "LINK").length;

    const storageUsed = files
      .filter((item) => item.type === "FILE")
      .reduce((sum, item) => sum + (item.size || 0), 0);

    const lastUpload = files.length > 0 ? files[0].createdAt : null;

    // ===========================
    // FILE LIST
    // ===========================

    const fileList = files
      .filter((item) => item.type === "FILE")
      .map((item) => ({
        id: item._id,

        title: item.title,

        url: item.url,

        extension: item.extension,

        size: item.size,

        uploadedAt: item.createdAt,

        uploadedBy: item.uploadedByUserId,
      }));

    // ===========================
    // LINK LIST
    // ===========================

    const links = files
      .filter((item) => item.type === "LINK")
      .map((item) => ({
        id: item._id,

        title: item.title,

        url: item.url,

        uploadedAt: item.createdAt,

        uploadedBy: item.uploadedByUserId,
      }));

    // ===========================
    // RECENT ACTIVITY
    // ===========================

    const recentActivity = files.slice(0, 10).map((item) => ({
      id: item._id,

      type: item.type,

      title: item.title,

      uploadedAt: item.createdAt,

      uploadedBy: item.uploadedByUserId,
    }));

    // ===========================
    // RESPONSE
    // ===========================

    return NextResponse.json(
      {
        stats: {
          totalFiles,
          totalLinks,
          storageUsed,
          lastUpload,
        },

        files: fileList,

        links,

        recentActivity,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // ==========================
    // VERIFY PROJECT
    // ==========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
      approvalStatus: "APPROVED",
      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    const formData = await req.formData();

    const type = formData.get("type");

    // ==========================
    // FILE UPLOAD
    // ==========================

    if (type === "FILE") {
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json(
          {
            message: "File is required.",
          },
          {
            status: 400,
          },
        );
      }

      const url = await uploadOnCloudinary(file);

      if (!url) {
        return NextResponse.json(
          {
            message: "Upload failed.",
          },
          {
            status: 500,
          },
        );
      }

      await ProjectFiles.create({
        companyId,
        projectId: project._id,
        uploadedByUserId: managerId,

        name: file.name,

        url,

        size: file.size,

        mimeType: file.type,
      });

      return NextResponse.json(
        {
          message: "File uploaded successfully.",
        },
        {
          status: 201,
        },
      );
    }

    // ==========================
    // ADD LINK
    // ==========================

    if (type === "LINK") {
      const title = String(formData.get("title") || "");

      const url = String(formData.get("url") || "");

      const linkType = String(formData.get("linkType") || "OTHER");

      if (!title || !url) {
        return NextResponse.json(
          {
            message: "Title and URL are required.",
          },
          {
            status: 400,
          },
        );
      }

      await projectLinkModel.create({
        companyId,
        projectId: project._id,

        createdByUserId: managerId,

        title,

        url,

        type: linkType,
      });

      return NextResponse.json(
        {
          message: "Link added successfully.",
        },
        {
          status: 201,
        },
      );
    }

    return NextResponse.json(
      {
        message: "Invalid upload type.",
      },
      {
        status: 400,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}
