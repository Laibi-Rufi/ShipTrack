"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Project = {
  id: number;
  name: string;
  description: string | null;
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadProjects() {
    try {
      const response = await fetch("/api/projects");
      const data = await response.json();

      if (response.ok) {
        setProjects(data.projects);
      } else {
        setMessage(data.message || "Unable to load projects.");
      }
    } catch {
      setMessage("Something went wrong while loading projects.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const url = editingId ? `/api/projects/${editingId}` : "/api/projects";

    const method = editingId ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, description }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Operation failed.");
        return;
      }

      setName("");
      setDescription("");
      setEditingId(null);
      setMessage(
        editingId
          ? "Project updated successfully!"
          : "Project added successfully!",
      );

      await loadProjects();
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  function handleEdit(project: Project) {
    setEditingId(project.id);
    setName(project.name);
    setDescription(project.description || "");
    setMessage("");
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Unable to delete project.");
        return;
      }

      setMessage("Project deleted successfully!");

      if (editingId === id) {
        setEditingId(null);
        setName("");
        setDescription("");
      }

      await loadProjects();
    } catch {
      setMessage("Something went wrong. Please try again.");
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setDescription("");
  }

  return (
    <div className="min-h-screen bg-[#090B14] text-white">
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
            className="block rounded-xl bg-[#7047EB]/20 px-4 py-3 text-[#A78BFA]"
          >
            Projects
          </Link>

          <Link
            href="/#releases"
            className="block rounded-xl px-4 py-3 text-slate-400 hover:bg-white/5"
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

      <main className="min-h-screen p-6 md:ml-64 md:p-10">
        <header className="mb-10 flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">Workspace / Projects</p>
            <h1 className="mt-2 text-3xl font-bold">Projects</h1>
            <p className="mt-2 text-slate-400">
              Manage all your software projects.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-white/10 px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
          >
            Back to Dashboard
          </Link>
        </header>

        <section className="mb-8 rounded-2xl border border-white/5 bg-[#101421] p-6">
          <h2 className="mb-5 text-xl font-semibold">
            {editingId ? "Edit Project" : "Add New Project"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Project Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Enter project name"
                required
                minLength={2}
                maxLength={100}
                className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Description
              </label>

              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe your project"
                rows={3}
                className="w-full rounded-xl border border-white/10 bg-[#090B14] px-4 py-3 text-white outline-none focus:border-[#7047EB]"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-xl bg-[#7047EB] px-6 py-3 font-medium text-white hover:bg-[#6038D5]"
              >
                {editingId ? "Update Project" : "Add Project"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="rounded-xl border border-white/10 px-6 py-3 text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {message && <p className="mt-4 text-sm text-violet-300">{message}</p>}
        </section>

        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your Projects</h2>
            <span className="text-sm text-slate-400">
              {projects.length} projects
            </span>
          </div>

          {loading ? (
            <p className="text-slate-400">Loading projects...</p>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#101421] p-10 text-center">
              <h3 className="text-lg font-semibold">No projects yet</h3>
              <p className="mt-2 text-sm text-slate-400">
                Add your first project using the form above.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="rounded-2xl border border-white/5 bg-[#101421] p-6"
                >
                  <h3 className="text-lg font-semibold">{project.name}</h3>

                  <p className="mt-3 min-h-12 text-sm leading-6 text-slate-400">
                    {project.description || "No description provided."}
                  </p>

                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => handleEdit(project)}
                      className="rounded-lg border border-[#7047EB]/40 px-4 py-2 text-sm text-violet-300 hover:bg-[#7047EB]/10"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(project.id)}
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
