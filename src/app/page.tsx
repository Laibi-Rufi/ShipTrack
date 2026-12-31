import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#090B14] text-white">
      <nav className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#0D101B] px-6 py-5 md:px-12">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-violet-400">Ship</span>Track
          </h1>
          <p className="text-[9px] tracking-[2px] text-slate-500">
            RELEASE MANAGEMENT
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-white/5"
          >
            Login
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-500"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:px-12 md:py-32">
        <div>
          <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-2 text-xs text-violet-300">
            Software Release & Incident Management
          </span>

          <h2 className="mt-7 text-4xl font-bold leading-tight md:text-6xl">
            Manage Your Software Projects with{" "}
            <span className="text-violet-400">Confidence.</span>
          </h2>

          <p className="mt-6 max-w-xl text-base leading-7 text-slate-400">
            ShipTrack helps you organize software projects, track releases, and
            manage incidents through one simple workspace.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-semibold shadow-lg shadow-violet-950/40 hover:bg-violet-500"
            >
              Get Started →
            </Link>

            <Link
              href="/login"
              className="rounded-xl border border-white/15 px-7 py-3.5 text-sm font-semibold text-slate-300 hover:bg-white/5"
            >
              Login to Workspace
            </Link>
          </div>
        </div>

        <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21153D] to-[#101421] p-6 shadow-2xl shadow-purple-950/30 md:p-9">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Your Workspace</p>
              <p className="mt-1 text-xs text-slate-500">
                Manage everything in one place
              </p>
            </div>
            <span className="rounded-lg bg-violet-500/15 px-3 py-2 text-xs text-violet-300">
              ShipTrack
            </span>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              { label: "Projects", value: "Manage" },
              { label: "Releases", value: "Track" },
              { label: "Incidents", value: "Monitor" },
              { label: "Workspace", value: "Organize" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-[#151A2A] p-5"
              >
                <p className="text-xs text-slate-500">{item.label}</p>
                <p className="mt-3 text-lg font-bold text-violet-300">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-2xl border border-white/10 bg-[#151A2A] p-5">
            <p className="text-sm font-semibold">One organized workspace</p>
            <div className="mt-4 space-y-3">
              {[
                "Project Management",
                "Release Tracking",
                "Incident Monitoring",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-sm text-slate-300"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-500/20 text-xs text-violet-300">
                    ✓
                  </span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-white/[0.07] bg-[#0D101B] px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[2px] text-violet-400">
              Features
            </p>
            <h2 className="mt-3 text-3xl font-bold">
              Everything You Need to Stay Organized
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-400">
              Manage your software development activities without switching
              between different tools.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <FeatureCard
              icon="▦"
              title="Project Management"
              description="Create, update, view and manage all your software projects."
            />
            <FeatureCard
              icon="↗"
              title="Release Tracking"
              description="Keep track of software releases, versions and deployment status."
            />
            <FeatureCard
              icon="⚠"
              title="Incident Management"
              description="Record incidents, monitor their severity and track their status."
            />
          </div>
        </div>
      </section>

      <section className="px-6 py-20 text-center md:px-12">
        <h2 className="text-3xl font-bold">Ready to Organize Your Workflow?</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-400">
          Create your ShipTrack account and manage your projects, releases and
          incidents in one workspace.
        </p>
        <Link
          href="/signup"
          className="mt-8 inline-block rounded-xl bg-violet-600 px-8 py-3.5 text-sm font-semibold hover:bg-violet-500"
        >
          Create Your Account →
        </Link>
      </section>

      <footer className="border-t border-white/10 bg-[#0D101B] px-6 py-7 text-center text-xs text-slate-500">
        ShipTrack © 2026 — Software Release & Incident Management Platform
      </footer>
    </main>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#101421] p-7 transition hover:border-violet-500/40">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/15 text-2xl text-violet-400">
        {icon}
      </div>
      <h3 className="mt-5 text-lg font-semibold">{title}</h3>
      <p className="mt-3 text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}
