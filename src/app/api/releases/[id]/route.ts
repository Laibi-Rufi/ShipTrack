import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq, and, inArray } from "drizzle-orm";

import { db } from "../../../../../db";
import { projects, releases } from "../../../../../db/schema";
import { verifySession } from "../../../../lib/auth";

// GET: Single release ki details dekhna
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
    const releaseId = Number(id);

    if (!Number.isInteger(releaseId) || releaseId <= 0) {
      return NextResponse.json(
        { message: "Invalid release ID." },
        { status: 400 },
      );
    }

    const [release] = await db
      .select({
        id: releases.id,
        projectId: releases.projectId,
        version: releases.version,
        environment: releases.environment,
        status: releases.status,
        releaseNotes: releases.releaseNotes,
        deployedAt: releases.deployedAt,
        createdAt: releases.createdAt,
      })
      .from(releases)
      .innerJoin(projects, eq(releases.projectId, projects.id))
      .where(
        and(eq(releases.id, releaseId), eq(projects.ownerId, session.userId)),
      )
      .limit(1);

    if (!release) {
      return NextResponse.json(
        { message: "Release not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      release,
    });
  } catch (error) {
    console.error("Get release error:", error);

    return NextResponse.json(
      { message: "Unable to fetch release." },
      { status: 500 },
    );
  }
}

// UPDATE: Release edit karna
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
    const releaseId = Number(id);

    if (!Number.isInteger(releaseId) || releaseId <= 0) {
      return NextResponse.json(
        { message: "Invalid release ID." },
        { status: 400 },
      );
    }

    const body = await request.json();

    const projectId = Number(body.projectId);

    const version = typeof body.version === "string" ? body.version.trim() : "";

    const environment =
      typeof body.environment === "string" ? body.environment.trim() : "";

    const status = typeof body.status === "string" ? body.status : "";

    const releaseNotes =
      typeof body.releaseNotes === "string" ? body.releaseNotes.trim() : "";

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      version.length < 1 ||
      version.length > 50 ||
      environment.length < 1 ||
      environment.length > 50 ||
      !["pending", "deployed", "failed"].includes(status)
    ) {
      return NextResponse.json(
        { message: "Please provide valid release details." },
        { status: 400 },
      );
    }

    const [ownedProject] = await db
      .select({ id: projects.id })
      .from(projects)
      .where(
        and(eq(projects.id, projectId), eq(projects.ownerId, session.userId)),
      )
      .limit(1);

    if (!ownedProject) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    const [updatedRelease] = await db
      .update(releases)
      .set({
        projectId,
        version,
        environment,
        status,
        releaseNotes,
        deployedAt: status === "deployed" ? new Date() : null,
      })
      .where(and(eq(releases.id, releaseId), eq(releases.projectId, projectId)))
      .returning();

    if (!updatedRelease) {
      return NextResponse.json(
        { message: "Release not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      release: updatedRelease,
    });
  } catch (error) {
    console.error("Update release error:", error);

    return NextResponse.json(
      { message: "Unable to update release." },
      { status: 500 },
    );
  }
}

// DELETE: Release delete karna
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
    const releaseId = Number(id);

    if (!Number.isInteger(releaseId) || releaseId <= 0) {
      return NextResponse.json(
        { message: "Invalid release ID." },
        { status: 400 },
      );
    }

    const ownedProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.ownerId, session.userId));

    const projectIds = ownedProjects.map((project) => project.id);

    if (projectIds.length === 0) {
      return NextResponse.json(
        { message: "Release not found." },
        { status: 404 },
      );
    }

    const [deletedRelease] = await db
      .delete(releases)
      .where(
        and(
          eq(releases.id, releaseId),
          inArray(releases.projectId, projectIds),
        ),
      )
      .returning();

    if (!deletedRelease) {
      return NextResponse.json(
        { message: "Release not found." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Release deleted successfully.",
    });
  } catch (error) {
    console.error("Delete release error:", error);

    return NextResponse.json(
      { message: "Unable to delete release." },
      { status: 500 },
    );
  }
}
