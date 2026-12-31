import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";

import { db } from "../../../../db";
import { projects } from "../../../../db/schema";
import { verifySession } from "../../../lib/auth";

// READ: Logged-in user ke projects show karna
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
      .select()
      .from(projects)
      .where(eq(projects.ownerId, session.userId));

    return NextResponse.json({
      success: true,
      projects: userProjects,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to fetch projects." },
      { status: 500 },
    );
  }
}

// CREATE: Naya project database mein save karna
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

    const name = typeof body.name === "string" ? body.name.trim() : "";

    const description =
      typeof body.description === "string" ? body.description.trim() : "";

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { message: "Project name must be 2 to 100 characters." },
        { status: 400 },
      );
    }

    const [newProject] = await db
      .insert(projects)
      .values({
        ownerId: session.userId,
        name,
        description,
      })
      .returning();

    return NextResponse.json(
      {
        success: true,
        project: newProject,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: "Unable to create project." },
      { status: 500 },
    );
  }
}
