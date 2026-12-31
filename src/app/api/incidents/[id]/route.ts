import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "../../../../../db";
import { projects, incidents } from "../../../../../db/schema";
import { verifySession } from "../../../../lib/auth";

// GET: Single incident ki details dekhna
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("shiptrack_session")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json({ message: "Invalid session" }, { status: 401 });
    }

    const { id } = await params;
    const incidentId = Number(id);

    if (!Number.isInteger(incidentId) || incidentId <= 0) {
      return NextResponse.json(
        { message: "Invalid incident ID" },
        { status: 400 },
      );
    }

    const [incident] = await db
      .select({
        id: incidents.id,
        projectId: incidents.projectId,
        createdBy: incidents.createdBy,
        title: incidents.title,
        description: incidents.description,
        severity: incidents.severity,
        status: incidents.status,
        createdAt: incidents.createdAt,
      })
      .from(incidents)
      .innerJoin(projects, eq(incidents.projectId, projects.id))
      .where(
        and(eq(incidents.id, incidentId), eq(projects.ownerId, session.userId)),
      )
      .limit(1);

    if (!incident) {
      return NextResponse.json(
        { message: "Incident not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      incident,
    });
  } catch (error) {
    console.error("GET incident error:", error);

    return NextResponse.json(
      { message: "Failed to fetch incident" },
      { status: 500 },
    );
  }
}

// PUT: Update incident
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("shiptrack_session")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json({ message: "Invalid session" }, { status: 401 });
    }

    const { id } = await params;
    const incidentId = Number(id);

    if (!Number.isInteger(incidentId) || incidentId <= 0) {
      return NextResponse.json(
        { message: "Invalid incident ID" },
        { status: 400 },
      );
    }

    const body = await request.json();

    const projectId = Number(body.projectId);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const severity = typeof body.severity === "string" ? body.severity : "";
    const status = typeof body.status === "string" ? body.status : "";

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !title ||
      title.length > 200 ||
      description.length > 5000 ||
      !["low", "medium", "high", "critical"].includes(severity) ||
      !["open", "in_progress", "resolved"].includes(status)
    ) {
      return NextResponse.json(
        { message: "Invalid incident details" },
        { status: 400 },
      );
    }

    // User ke tamam projects hasil karo
    const userProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.ownerId, session.userId));

    const projectIds = userProjects.map((project) => project.id);

    if (projectIds.length === 0 || !projectIds.includes(projectId)) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 },
      );
    }

    // Sirf apne project ka incident update hoga
    const [updatedIncident] = await db
      .update(incidents)
      .set({
        projectId,
        title,
        description: description || null,
        severity,
        status,
      })
      .where(
        and(
          eq(incidents.id, incidentId),
          inArray(incidents.projectId, projectIds),
        ),
      )
      .returning();

    if (!updatedIncident) {
      return NextResponse.json(
        { message: "Incident not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Incident updated successfully",
      incident: updatedIncident,
    });
  } catch (error) {
    console.error("PUT incident error:", error);

    return NextResponse.json(
      { message: "Failed to update incident" },
      { status: 500 },
    );
  }
}

// DELETE: Delete incident
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("shiptrack_session")?.value;

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await verifySession(token);

    if (!session) {
      return NextResponse.json({ message: "Invalid session" }, { status: 401 });
    }

    const { id } = await params;
    const incidentId = Number(id);

    if (!Number.isInteger(incidentId) || incidentId <= 0) {
      return NextResponse.json(
        { message: "Invalid incident ID" },
        { status: 400 },
      );
    }

    const userProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.ownerId, session.userId));

    const projectIds = userProjects.map((project) => project.id);

    if (projectIds.length === 0) {
      return NextResponse.json(
        { message: "Incident not found" },
        { status: 404 },
      );
    }

    const [deletedIncident] = await db
      .delete(incidents)
      .where(
        and(
          eq(incidents.id, incidentId),
          inArray(incidents.projectId, projectIds),
        ),
      )
      .returning();

    if (!deletedIncident) {
      return NextResponse.json(
        { message: "Incident not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      message: "Incident deleted successfully",
    });
  } catch (error) {
    console.error("DELETE incident error:", error);

    return NextResponse.json(
      { message: "Failed to delete incident" },
      { status: 500 },
    );
  }
}
