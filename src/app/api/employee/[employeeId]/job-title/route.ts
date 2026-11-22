import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import User from "../../../../../model/user.model";
import Membership from "../../../../../model/membership.model";


interface RouteContext {
  params: Promise<{
    employeeId: string;
  }>;
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    await connectDB();

    const { employeeId } = await context.params;

    if (!employeeId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID is required.",
        },
        { status: 400 }
      );
    }

    const body = await request.json();

    const jobTitle =
      typeof body.jobTitle === "string"
        ? body.jobTitle.trim()
        : "";

    if (!jobTitle) {
      return NextResponse.json(
        {
          success: false,
          message: "Job title is required.",
        },
        { status: 400 }
      );
    }

    if (jobTitle.length > 100) {
      return NextResponse.json(
        {
          success: false,
          message: "Job title cannot exceed 100 characters.",
        },
        { status: 400 }
      );
    }

    const user = await User.findById(employeeId).select(
      "_id name email image"
    );

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    const updatedMembership = await Membership.findOneAndUpdate(
      {
        userId: employeeId,
      },
      {
        $set: {
          jobTitle,
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("_id userId companyId jobTitle role status");

    if (!updatedMembership) {
      return NextResponse.json(
        {
          success: false,
          message: "Membership not found for this employee.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Global job title updated successfully.",
        employee: {
          _id: user._id,
          name: user.name,
          email: user.email,
          image: user.image,
          globalJobTitle: updatedMembership.jobTitle,
        },
        membership: updatedMembership,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH global job title error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update global job title.",
      },
      { status: 500 }
    );
  }
}