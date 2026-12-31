"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Project = {
  id: number;
  name: string;
};

type Release = {
  id: number;
  projectId: number;
  version: string;
  environment: string;
  status: string;
  releaseNotes: string | null;
  deployedAt: string | null;
};

export default function ReleasesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [releases, setReleases] = useState<Release[]>([]);

  const [projectId, setProjectId] = useState("");
  const [version, setVersion] = useState("");
  const [environment, setEnvironment] = useState("Development");
  const [status, setStatus] = useState("pending");
  const [releaseNotes, setReleaseNotes] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadData() {
    try {
      const [projectResponse, releaseResponse] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/releases"),
      ]);

      const projectData = await projectResponse.json();
      const releaseData = await releaseResponse.json();

      if (!projectResponse.ok || !releaseResponse.ok) {
        setMessage(
          projectData.message || releaseData.message || "Unable to load data.",
        );
        return;
      }

      setProjects(projectData.projects);
      setReleases(releaseData.releases);
    } catch {
      setMessage("Something went wrong while loading data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetForm() {
    setProjectId("");
    setVersion("");
    setEnvironment("Development");
    setStatus("pending");
    setReleaseNotes("");
    setEditingId(null);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!projectId) {
      setMessage("Please select a project first.");
      return;
    }

    const url = editingId ? `/api/releases/${editingId}` : "/api/releases";

    const method = editingId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: Number(projectId),
          version,
          environment,
          status,
          releaseNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Operation failed.");
        return;
      }

      setMessage(
        editingId
          ? "Release updated successfully!"
          : "Release added successfully!",
      );

      resetForm();
      await loadData();
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  function handleEdit(release: Release) {
    setEditingId(release.id);
    setProjectId(String(release.projectId));
    setVersion(release.version);
    setEnvironment(release.environment);
    setStatus(release.status);
    setReleaseNotes(release.releaseNotes || "");
    setMessage("");
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this release?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/releases/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to delete release.");
        return;
      }

      setMessage("Release deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await loadData();
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  function getProjectName(id: number) {
    return (
      projects.find((project) => project.id === id)?.name || "Unknown Project"
    );
  }

  return (
    <div className="min-h-screen bg-[#090B14] text-white">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-white/5 bg-[#0D101B] p-6 md:block">
        <Link href="/" className="mb-12 block text-2xl font-bold">
          Ship<span className="text-[#7047EB]">Track</span>
        </Link>

        <nav className="space-y-3">
          <Link
            href="/"
            className="block rounded-xl px-4 py-3 text-slate-400 hover:bg-white/5"
          >
            Dashboard
          </Link>

          <Link
            href="/projects"
            className="block rounded-xl px-4 py-3 text-slate-400 hover:bg-white/5"
          >
            Projects
          </Link>

          <Link
            href="/releases"
            className="block rounded-xl bg-[#7047EB]/20 px-4 py-3 text-[#A78BFA]"
          >
            Releases
          </Link>

          <Link
            href="/#incidents"
            className="block rounded-xl px-4 py-3 text-slate-400 hover:bg-white/5"
          >
            Incidents
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen p-6 md:ml-64 md:p-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Workspace / Releases</p>

            <h1 className="mt-2 text-3xl font-bold">Releases</h1>

            <p className="mt-2 text-slate-400">
              Manage your software releases and deployments.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
          >
            Back to Dashboard
          </Link>
        </header>

        {/* Add / Edit Form */}
        <section className="mb-8 rounded-2xl border border-white/5 bg-[#101421] p-6">
          <h2 className="mb-6 text-xl font-semibold">
            {editingId ? "Edit Release" : "Add New Release"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Select Project
              </label>

              <select
                value={projectId}
                onChange={(event) => setProjectId(event.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
              >
                <option value="">Choose a project</option>

                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Version
                </label>

                <input
                  type="text"
                  value={version}
                  onChange={(event) => setVersion(event.target.value)}
                  placeholder="e.g. v1.0.0"
                  maxLength={50}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Environment
                </label>

                <select
                  value={environment}
                  onChange={(event) => setEnvironment(event.target.value)}
                  required
                  className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
                >
                  <option value="Development">Development</option>
                  <option value="Staging">Staging</option>
                  <option value="Production">Production</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Release Status
              </label>

              <select
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                required
                className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
              >
                <option value="pending">Pending</option>
                <option value="deployed">Deployed</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Release Notes
              </label>

              <textarea
                value={releaseNotes}
                onChange={(event) => setReleaseNotes(event.target.value)}
                placeholder="Write release details..."
                rows={3}
                className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={projects.length === 0}
                className="rounded-xl bg-[#7047EB] px-6 py-3 font-medium text-white hover:bg-[#6038D5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {editingId ? "Update Release" : "Add Release"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/10 px-6 py-3 text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {message && <p className="mt-5 text-sm text-violet-300">{message}</p>}

          {!loading && projects.length === 0 && (
            <p className="mt-4 text-sm text-amber-300">
              Please create a project before adding a release.
            </p>
          )}
        </section>

        {/* Releases List */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">All Releases</h2>

            <span className="text-sm text-slate-400">
              {releases.length} releases
            </span>
          </div>

          {loading ? (
            <p className="text-slate-400">Loading releases...</p>
          ) : releases.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#101421] p-10 text-center">
              <h3 className="text-lg font-semibold">No releases yet</h3>

              <p className="mt-2 text-sm text-slate-400">
                Add your first release using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {releases.map((release) => (
                <div
                  key={release.id}
                  className="rounded-2xl border border-white/5 bg-[#101421] p-6"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500">
                        {getProjectName(release.projectId)}
                      </p>

                      <h3 className="mt-2 text-xl font-bold">
                        {release.version}
                      </h3>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        release.status === "deployed"
                          ? "bg-green-500/10 text-green-400"
                          : release.status === "failed"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {release.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-400">
                    <p>Environment: {release.environment}</p>

                    <p>Release Notes: {release.releaseNotes || "No notes"}</p>

                    {release.deployedAt && (
                      <p>
                        Deployed:{" "}
                        {new Date(release.deployedAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => handleEdit(release)}
                      className="rounded-lg border border-[#7047EB]/40 px-4 py-2 text-sm text-violet-300 hover:bg-[#7047EB]/10"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(release.id)}
                      className="rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
