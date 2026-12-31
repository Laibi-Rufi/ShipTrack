import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq, and } from "drizzle-orm";

import { db } from "../../../../../db";
import { projects } from "../../../../../db/schema";
import { verifySession } from "../../../../lib/auth";

// GET: Specific project view karna
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("shiptrack_session")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 },
      );
    }

    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json(
        { message: "Invalid session." },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 },
      );
    }

    const [project] = await db
      .select()
      .from(projects)
      .where(
        and(eq(projects.id, projectId), eq(projects.ownerId, session.userId)),
      )
      .limit(1);

    if (!project) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return NextResponse.json(
      { message: "Unable to fetch project." },
      { status: 500 },
    );
  }
}

// UPDATE: Project edit karna
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("shiptrack_session")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 },
      );
    }

    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json(
        { message: "Invalid session." },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 },
      );
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";

    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { message: "Project name must be 2 to 100 characters." },
        { status: 400 },
      );
    }

    const [updatedProject] = await db
      .update(projects)
      .set({ name, description })
      .where(
        and(eq(projects.id, projectId), eq(projects.ownerId, session.userId)),
      )
      .returning();

    if (!updatedProject) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      project: updatedProject,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return NextResponse.json(
      { message: "Unable to update project." },
      { status: 500 },
    );
  }
}

// DELETE: Project delete karna
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("shiptrack_session")?.value;

    if (!token) {
      return NextResponse.json(
        { message: "Please log in first." },
        { status: 401 },
      );
    }

    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json(
        { message: "Invalid session." },
        { status: 401 },
      );
    }

    const { id } = await context.params;
    const projectId = Number(id);

    if (!Number.isInteger(projectId) || projectId <= 0) {
      return NextResponse.json(
        { message: "Invalid project ID." },
        { status: 400 },
      );
    }

    const [deletedProject] = await db
      .delete(projects)
      .where(
        and(eq(projects.id, projectId), eq(projects.ownerId, session.userId)),
      )
      .returning();

    if (!deletedProject) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return NextResponse.json(
      { message: "Unable to delete project." },
      { status: 500 },
    );
  }
}
