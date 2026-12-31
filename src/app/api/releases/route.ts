import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq, and, inArray } from "drizzle-orm";

import { db } from "../../../../db";
import { projects, releases } from "../../../../db/schema";
import { verifySession } from "../../../lib/auth";

// READ: Logged-in user ke releases show karna
export async function GET() {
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

    const userProjects = await db
      .select({ id: projects.id })
      .from(projects)
      .where(eq(projects.ownerId, session.userId));

    const projectIds = userProjects.map((project) => project.id);

    if (projectIds.length === 0) {
      return NextResponse.json({
        success: true,
        releases: [],
      });
    }

    const userReleases = await db
      .select()
      .from(releases)
      .where(inArray(releases.projectId, projectIds));

    return NextResponse.json({
      success: true,
      releases: userReleases,
    });
  } catch (error) {
    console.error("Fetch releases error:", error);

    return NextResponse.json(
      { message: "Unable to fetch releases." },
      { status: 500 },
    );
  }
}

// CREATE: Naya release save karna
export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const projectId = Number(body.projectId);
    const version = typeof body.version === "string" ? body.version.trim() : "";
    const environment =
      typeof body.environment === "string" ? body.environment.trim() : "";
    const status = typeof body.status === "string" ? body.status : "pending";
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

    const [newRelease] = await db
      .insert(releases)
      .values({
        projectId,
        version,
        environment,
        status,
        releaseNotes,
        deployedAt: status === "deployed" ? new Date() : null,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        release: newRelease,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create release error:", error);

    return NextResponse.json(
      { message: "Unable to create release." },
      { status: 500 },
    );
  }
}
