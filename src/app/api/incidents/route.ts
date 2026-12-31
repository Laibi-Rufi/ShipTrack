import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq, inArray } from "drizzle-orm";

import { db } from "../../../../db";
import { projects, incidents } from "../../../../db/schema";
import { verifySession } from "../../../lib/auth";

// GET: Logged-in user ke incidents show karna
export async function GET() {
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

    const userProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.ownerId, session.userId));

    const projectIds = userProjects.map((project) => project.id);

    if (projectIds.length === 0) {
      return NextResponse.json([]);
    }

    const userIncidents = await db
      .select()
      .from(incidents)
      .where(inArray(incidents.projectId, projectIds));

    return NextResponse.json(userIncidents);
  } catch (error) {
    console.error("GET incidents error:", error);

    return NextResponse.json(
      { message: "Failed to fetch incidents" },
      { status: 500 },
    );
  }
}

// POST: New incident add karna
export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const projectId = Number(body.projectId);
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const severity = typeof body.severity === "string" ? body.severity : "low";
    const status = typeof body.status === "string" ? body.status : "open";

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

    // Check ke project logged-in user ka hai
    const [project] = await db
      .select()
      .from(projects)
      .where(eq(projects.id, projectId))
      .limit(1);

    if (!project || project.ownerId !== session.userId) {
      return NextResponse.json(
        { message: "Project not found" },
        { status: 404 },
      );
    }

    const [newIncident] = await db
      .insert(incidents)
      .values({
        projectId,
        createdBy: session.userId,
        title,
        description: description || null,
        severity,
        status,
      })
      .returning();

    return NextResponse.json(
      {
        message: "Incident created successfully",
        incident: newIncident,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("POST incident error:", error);

    return NextResponse.json(
      { message: "Failed to create incident" },
      { status: 500 },
    );
  }
}
