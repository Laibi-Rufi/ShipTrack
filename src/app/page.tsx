import { cookies } from "next/headers";
import { eq, inArray } from "drizzle-orm";
import { redirect } from "next/navigation";

import LogoutButton from "../components/LogoutButton";
import { db } from "../../db";
import { projects, releases, incidents } from "../../db/schema";
import { verifySession } from "../lib/auth";

export const instant = false;

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get("shiptrack_session")?.value;

  if (!token) redirect("/login");

  const session = await verifySession(token);

  if (!session) redirect("/login");

  // Logged-in user ke projects
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.ownerId, session.userId));

  const projectIds = userProjects.map((project) => project.id);

  // User ke releases aur incidents
  const userReleases =
    projectIds.length > 0
      ? await db
          .select()
          .from(releases)
          .where(inArray(releases.projectId, projectIds))
      : [];

  const userIncidents =
    projectIds.length > 0
      ? await db
          .select()
          .from(incidents)
          .where(inArray(incidents.projectId, projectIds))
      : [];

  const activeReleases = userReleases.filter(
    (release) => release.status === "pending",
  ).length;

  const openIncidents = userIncidents.filter(
    (incident) => incident.status === "open",
  ).length;

  // Recent activities database se
  const recentActivities = [
    ...userReleases.map((release) => ({
      id: `release-${release.id}`,
      icon: "↗",
      color: "purple",
      title: `Release ${release.version} - ${release.status}`,
      project:
        userProjects.find((p) => p.id === release.projectId)?.name ||
        "Unknown Project",
      date: release.createdAt,
    })),
    ...userIncidents.map((incident) => ({
      id: `incident-${incident.id}`,
      icon: "⚠",
      color: "blue",
      title: `Incident: ${incident.title}`,
      project:
        userProjects.find((p) => p.id === incident.projectId)?.name ||
        "Unknown Project",
      date: incident.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  const stats = [
    {
      title: "Total Projects",
      value: String(userProjects.length),
      change: "Database",
      icon: "▦",
      color: "purple",
      bars: [25, 40, 32, 55, 42, 70, 58, 85],
    },
    {
      title: "Active Releases",
      value: String(activeReleases),
      change: "Database",
      icon: "↗",
      color: "blue",
      bars: [30, 45, 35, 60, 50, 75, 65, 90],
    },
    {
      title: "Open Incidents",
      value: String(openIncidents),
      change: "Database",
      icon: "◉",
      color: "green",
      bars: [70, 55, 65, 40, 50, 35, 45, 25],
    },
    {
      title: "Tasks Completed",
      value: "76%",
      change: "Sample",
      icon: "✓",
      color: "orange",
      bars: [25, 35, 30, 55, 45, 70, 60, 85],
    },
  ];

  const displayDate = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-[#090B14] text-white md:flex">
      <aside className="flex w-full flex-col border-b border-white/10 bg-[#0D101B] p-5 md:min-h-screen md:w-[245px] md:border-b-0 md:border-r">
        <div className="flex items-center gap-3">
          <ShipTrackLogo />
          <div>
            <h1 className="text-xl font-bold tracking-tight">ShipTrack</h1>
            <p className="text-[10px] tracking-[2px] text-slate-500">
              RELEASE MANAGEMENT
            </p>
          </div>
        </div>

        <p className="mb-3 mt-10 text-[10px] font-semibold uppercase tracking-[2px] text-slate-600">
          Workspace
        </p>

        <nav className="grid grid-cols-2 gap-2 md:block md:space-y-2">
          <NavItem icon="▦" label="Dashboard" active href="/" />
          <NavItem icon="▤" label="Projects" href="/projects" />
          <NavItem icon="↗" label="Releases" href="/releases" />
          <NavItem icon="◉" label="Incidents" href="/incidents" />
        </nav>

        <p className="mb-3 mt-9 hidden text-[10px] font-semibold uppercase tracking-[2px] text-slate-600 md:block">
          Management
        </p>

        <nav className="hidden space-y-2 md:block">
          <NavItem icon="♙" label="Team" />
          <NavItem icon="▥" label="Analytics" />
          <NavItem icon="⚙" label="Settings" />
        </nav>

        <div className="mt-auto hidden rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#21153D] to-[#121525] p-4 md:block">
          <div className="mb-3 text-xl text-violet-400">✦</div>
          <p className="text-sm font-semibold">ShipTrack Workspace</p>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            Manage projects, releases and incidents in one place.
          </p>
          <div className="mt-4 rounded-lg bg-violet-600 px-3 py-2 text-center text-xs font-semibold">
            Explore Workspace
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 md:p-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full max-w-sm">
            <span className="absolute left-4 top-3 text-slate-500">⌕</span>
            <input
              placeholder="Search projects, releases..."
              className="w-full rounded-xl border border-white/10 bg-[#111522] py-3 pl-11 pr-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="/projects"
              className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold shadow-lg shadow-violet-950/40 hover:bg-violet-500"
            >
              + New Project
            </a>

            <button className="rounded-xl border border-white/10 bg-[#111522] px-3 py-3 text-slate-300">
              ♧
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-violet-500 bg-[#292044] font-bold text-violet-200">
              ST
            </div>

            <LogoutButton />
          </div>
        </header>

        <section className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Workspace / Overview</p>
            <h2 className="mt-2 text-2xl font-bold md:text-3xl">
              Welcome back! <span className="text-violet-400">✦</span>
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Here's what's happening with your projects today.
            </p>
          </div>

          <p className="rounded-lg border border-white/10 bg-[#111522] px-3 py-2 text-xs text-slate-400">
            ◷ {displayDate}
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </section>

        <section className="mt-6 grid gap-5 xl:grid-cols-[1.65fr_1fr]">
          <div className="rounded-2xl border border-white/[0.08] bg-[#101421] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Project Overview</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Project activity and progress
                </p>
              </div>

              <span className="rounded-lg border border-white/10 bg-[#171C2B] px-3 py-2 text-xs text-slate-400">
                All Projects
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-5 text-xs text-slate-400">
              <span>
                <i className="mr-2 inline-block h-2 w-2 rounded-full bg-violet-500" />
                Completed
              </span>
              <span>
                <i className="mr-2 inline-block h-2 w-2 rounded-full bg-blue-500" />
                In Progress
              </span>
              <span>
                <i className="mr-2 inline-block h-2 w-2 rounded-full bg-slate-500" />
                Planned
              </span>
            </div>

            <div className="relative mt-6 h-48 overflow-hidden border-b border-l border-white/10">
              <div className="absolute inset-0 flex flex-col justify-between">
                {["80", "60", "40", "20", "0"].map((n) => (
                  <div
                    key={n}
                    className="flex items-center border-t border-dashed border-white/[0.07]"
                  >
                    <span className="-ml-5 -mt-3 text-[9px] text-slate-600">
                      {n}
                    </span>
                  </div>
                ))}
              </div>

              <svg
                viewBox="0 0 600 180"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <defs>
                  <linearGradient id="purpleFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#985CFF" stopOpacity=".24" />
                    <stop offset="100%" stopColor="#985CFF" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <path
                  d="M0 130 L100 100 L200 65 L300 95 L400 45 L500 70 L600 25 L600 180 L0 180 Z"
                  fill="url(#purpleFill)"
                />
                <path
                  d="M0 130 L100 100 L200 65 L300 95 L400 45 L500 70 L600 25"
                  fill="none"
                  stroke="#A66BFF"
                  strokeWidth="3"
                />
                <path
                  d="M0 155 L100 135 L200 115 L300 125 L400 100 L500 115 L600 85"
                  fill="none"
                  stroke="#3998FF"
                  strokeWidth="2.5"
                />
                <path
                  d="M0 170 L100 160 L200 145 L300 150 L400 135 L500 140 L600 125"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                />
              </svg>
            </div>

            <div className="mt-3 flex justify-between text-[10px] text-slate-600">
              <span>Dec 01</span>
              <span>Dec 07</span>
              <span>Dec 14</span>
              <span>Dec 21</span>
              <span>Dec 31</span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#101421] p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Recent Activity</h3>
              <span className="text-xs text-violet-400">Latest 4</span>
            </div>

            <div className="mt-5 space-y-5">
              {recentActivities.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No recent activity yet.
                </p>
              ) : (
                recentActivities.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        item.color === "purple"
                          ? "bg-purple-500/15 text-purple-400"
                          : "bg-blue-500/15 text-blue-400"
                      }`}
                    >
                      {item.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {item.project}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-600">
                        {new Date(item.date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="mt-5 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div
            id="projects"
            className="rounded-2xl border border-white/[0.08] bg-[#101421] p-5"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-semibold">Your Projects</h3>
              <a href="/projects" className="text-xs text-violet-400">
                View all →
              </a>
            </div>

            <div className="grid grid-cols-[1.5fr_1fr] gap-3 border-b border-white/10 pb-3 text-[10px] uppercase tracking-wider text-slate-600">
              <span>Project</span>
              <span>Status</span>
            </div>

            {userProjects.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No projects found. Create your first project.
              </p>
            ) : (
              userProjects.slice(0, 5).map((project) => (
                <div
                  key={project.id}
                  className="grid grid-cols-[1.5fr_1fr] items-center gap-3 border-b border-white/[0.06] py-4 last:border-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">
                      {project.name}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-600">
                      Project #{project.id}
                    </p>
                  </div>

                  <span className="w-fit rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] capitalize text-emerald-400">
                    {project.status}
                  </span>
                </div>
              ))
            )}
          </div>

          <div
            id="releases"
            className="rounded-2xl border border-white/[0.08] bg-[#101421] p-5"
          >
            <h3 className="font-semibold">Release Status</h3>
            <p className="mt-1 text-xs text-slate-500">
              Current release distribution
            </p>

            <div className="mt-6 flex items-center justify-center gap-7">
              <div
                className="relative flex h-32 w-32 items-center justify-center rounded-full"
                style={{
                  background:
                    userReleases.length === 0
                      ? "#292D40"
                      : `conic-gradient(#8B5CF6 0% ${
                          (userReleases.filter((r) => r.status === "deployed")
                            .length /
                            userReleases.length) *
                          100
                        }%, #3B82F6 ${
                          (userReleases.filter((r) => r.status === "deployed")
                            .length /
                            userReleases.length) *
                          100
                        }% ${
                          ((userReleases.filter((r) => r.status === "deployed")
                            .length +
                            userReleases.filter((r) => r.status === "pending")
                              .length) /
                            userReleases.length) *
                          100
                        }%, #14B8A6 0%)`,
                }}
              >
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#101421]">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{userReleases.length}</p>
                    <p className="text-[9px] text-slate-500">Releases</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <Legend
                  color="bg-violet-500"
                  label="Deployed"
                  value={String(
                    userReleases.filter((r) => r.status === "deployed").length,
                  )}
                />
                <Legend
                  color="bg-blue-500"
                  label="Pending"
                  value={String(
                    userReleases.filter((r) => r.status === "pending").length,
                  )}
                />
                <Legend
                  color="bg-teal-500"
                  label="Failed"
                  value={String(
                    userReleases.filter((r) => r.status === "failed").length,
                  )}
                />
              </div>
            </div>

            <a
              href="/releases"
              className="mt-6 block text-center text-xs text-violet-400"
            >
              Manage Releases →
            </a>
          </div>
        </section>

        <footer className="mt-8 border-t border-white/[0.07] py-5 text-center text-xs text-slate-600">
          ShipTrack © 2026 — Software Release & Incident Management Platform
        </footer>
      </main>
    </div>
  );
}

function ShipTrackLogo() {
  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-br from-[#302052] to-[#17132B] shadow-lg shadow-purple-950/40">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        className="h-9 w-9"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M30 5C20 8 13 17 12 28L21 37C32 34 40 27 43 17L30 5Z"
          fill="url(#rocketGradient)"
        />
        <path
          d="M24 22L30 16"
          stroke="white"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx="29"
          cy="19"
          r="3.5"
          fill="#17112D"
          stroke="white"
          strokeWidth="1.5"
        />
        <path d="M13 28L6 32L9 21L16 17" fill="#A78BFA" />
        <path d="M21 37L17 44L28 41L32 34" fill="#8B5CF6" />
        <path
          d="M8 39C14 29 27 10 43 8"
          stroke="#C4B5FD"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="3 4"
        />
        <defs>
          <linearGradient id="rocketGradient" x1="12" y1="5" x2="43" y2="37">
            <stop stopColor="#C4B5FD" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

function NavItem({
  icon,
  label,
  active = false,
  href = "#",
}: {
  icon: string;
  label: string;
  active?: boolean;
  href?: string;
}) {
  return (
    <a
      href={href}
      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
        active
          ? "bg-gradient-to-r from-violet-600 to-purple-500 font-semibold text-white shadow-lg shadow-purple-950/40"
          : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
      }`}
    >
      <span>{icon}</span>
      {label}
    </a>
  );
}

function StatCard({
  title,
  value,
  change,
  icon,
  color,
  bars,
}: {
  title: string;
  value: string;
  change: string;
  icon: string;
  color: string;
  bars: number[];
}) {
  const colors: Record<string, string> = {
    purple: "text-violet-400 bg-violet-500/15",
    blue: "text-blue-400 bg-blue-500/15",
    green: "text-emerald-400 bg-emerald-500/15",
    orange: "text-amber-400 bg-amber-500/15",
  };

  const lineColors: Record<string, string> = {
    purple: "bg-violet-400",
    blue: "bg-blue-400",
    green: "bg-emerald-400",
    orange: "bg-amber-400",
  };

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#101421] p-5 transition hover:border-violet-500/30">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{title}</p>
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${colors[color]}`}
        >
          {icon}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-3xl font-bold">{value}</p>
          <p className="mt-2 text-[10px] text-emerald-400">{change}</p>
        </div>

        <div className="flex h-10 items-end gap-1">
          {bars.map((bar, i) => (
            <div
              key={i}
              className={`w-1.5 rounded-t ${lineColors[color]}`}
              style={{
                height: `${bar}%`,
                opacity: i % 2 === 0 ? 0.9 : 0.5,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Legend({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2 w-2 rounded-full ${color}`} />
      <span className="text-slate-400">{label}</span>
      <strong className="ml-auto text-slate-300">{value}</strong>
    </div>
  );
}
