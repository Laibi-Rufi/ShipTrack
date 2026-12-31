"use client";

import { useEffect, useState } from "react";

type Project = {
  id: number;
  name: string;
};

type Incident = {
  id: number;
  projectId: number;
  title: string;
  description: string | null;
  severity: string;
  status: string;
  createdAt: string;
};

export default function IncidentsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  const [projectId, setProjectId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState("low");
  const [status, setStatus] = useState("open");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    try {
      const [projectsResponse, incidentsResponse] = await Promise.all([
        fetch("/api/projects"),
        fetch("/api/incidents"),
      ]);

      if (!projectsResponse.ok || !incidentsResponse.ok) {
        throw new Error("Failed to load data");
      }

      const projectsData = await projectsResponse.json();
      const incidentsData = await incidentsResponse.json();

      // Projects response ko array mein convert karna
      const projectList = Array.isArray(projectsData)
        ? projectsData
        : projectsData.projects;

      if (!Array.isArray(projectList)) {
        throw new Error("Projects data is not in the expected format.");
      }

      // Incidents response ko array mein convert karna
      const incidentList = Array.isArray(incidentsData)
        ? incidentsData
        : incidentsData.incidents;

      if (!Array.isArray(incidentList)) {
        throw new Error("Incidents data is not in the expected format.");
      }

      setProjects(projectList);
      setIncidents(incidentList);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to load incidents.",
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setProjectId("");
    setTitle("");
    setDescription("");
    setSeverity("low");
    setStatus("open");
    setEditingId(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!projectId || !title.trim()) {
      setMessage("Please select a project and enter an incident title.");
      return;
    }

    setSaving(true);

    try {
      const url = editingId ? `/api/incidents/${editingId}` : "/api/incidents";

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: Number(projectId),
          title: title.trim(),
          description: description.trim(),
          severity,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Operation failed");
      }

      setMessage(
        editingId
          ? "Incident updated successfully!"
          : "Incident added successfully!",
      );

      resetForm();
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong.",
      );
    } finally {
      setSaving(false);
    }
  }

  function handleEdit(incident: Incident) {
    setEditingId(incident.id);
    setProjectId(String(incident.projectId));
    setTitle(incident.title);
    setDescription(incident.description || "");
    setSeverity(incident.severity);
    setStatus(incident.status);

    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id: number) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this incident?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/incidents/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setMessage("Incident deleted successfully!");
      await loadData();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Unable to delete incident.",
      );
    }
  }

  function getProjectName(id: number) {
    return (
      projects.find((project) => project.id === id)?.name || "Unknown Project"
    );
  }

  function getSeverityColor(value: string) {
    switch (value) {
      case "critical":
        return "#EF4444";
      case "high":
        return "#F97316";
      case "medium":
        return "#EAB308";
      default:
        return "#22C55E";
    }
  }

  function getStatusColor(value: string) {
    switch (value) {
      case "resolved":
        return "#22C55E";
      case "in_progress":
        return "#A78BFA";
      default:
        return "#F59E0B";
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "12px",
    background: "#090B14",
    border: "1px solid #292D40",
    borderRadius: "8px",
    color: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box" as const,
  };

  const labelStyle = {
    display: "block",
    marginBottom: "8px",
    color: "#B8B9C9",
    fontSize: "13px",
  };

  const buttonStyle = {
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    background: "#7047EB",
    color: "white",
    cursor: "pointer",
    fontWeight: 600,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#090B14",
        color: "#FFFFFF",
        padding: "35px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ marginBottom: "30px" }}>
          <p style={{ color: "#9B7BFF", fontSize: "13px" }}>
            SHIPTRACK / MANAGEMENT
          </p>

          <h1 style={{ fontSize: "30px", margin: "10px 0" }}>
            Incident Management
          </h1>

          <p style={{ color: "#9295A8", fontSize: "14px" }}>
            Track, manage and resolve your project incidents.
          </p>
        </div>

        {message && (
          <div
            style={{
              background: "#171629",
              border: "1px solid #49377E",
              padding: "13px",
              borderRadius: "8px",
              marginBottom: "20px",
              color: "#C4B5FD",
            }}
          >
            {message}
          </div>
        )}

        {/* Incident Form */}
        <section
          style={{
            background: "#101421",
            border: "1px solid #22283A",
            borderRadius: "12px",
            padding: "25px",
            marginBottom: "30px",
          }}
        >
          <h2 style={{ fontSize: "19px", marginTop: 0 }}>
            {editingId ? "Edit Incident" : "Create New Incident"}
          </h2>

          <form onSubmit={handleSubmit}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "18px",
                marginTop: "22px",
              }}
            >
              <div>
                <label style={labelStyle}>Select Project</label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  style={inputStyle}
                  required
                >
                  <option value="">Choose a project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Incident Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter incident title"
                  maxLength={200}
                  style={inputStyle}
                  required
                />
              </div>

              <div>
                <label style={labelStyle}>Severity</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  style={inputStyle}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label style={labelStyle}>Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  style={inputStyle}
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: "18px" }}>
              <label style={labelStyle}>Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the incident..."
                maxLength={5000}
                rows={4}
                style={{
                  ...inputStyle,
                  resize: "vertical",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                gap: "12px",
                marginTop: "20px",
              }}
            >
              <button type="submit" disabled={saving} style={buttonStyle}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Incident"
                    : "Add Incident"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  style={{
                    ...buttonStyle,
                    background: "#292D40",
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Incidents List */}
        <section
          style={{
            background: "#101421",
            border: "1px solid #22283A",
            borderRadius: "12px",
            padding: "25px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              gap: "12px",
            }}
          >
            <h2 style={{ fontSize: "19px", margin: 0 }}>All Incidents</h2>

            <span style={{ color: "#9B7BFF", fontSize: "14px" }}>
              {incidents.length} Total
            </span>
          </div>

          {loading ? (
            <p style={{ color: "#9295A8" }}>Loading incidents...</p>
          ) : incidents.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "40px 10px",
                color: "#9295A8",
              }}
            >
              <h3>No incidents found</h3>
              <p>Create your first incident using the form above.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "15px" }}>
              {incidents.map((incident) => (
                <div
                  key={incident.id}
                  style={{
                    background: "#090B14",
                    border: "1px solid #292D40",
                    borderRadius: "10px",
                    padding: "18px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "15px",
                    }}
                  >
                    <div style={{ flex: 1, minWidth: "200px" }}>
                      <h3 style={{ margin: "0 0 9px", fontSize: "17px" }}>
                        {incident.title}
                      </h3>

                      <p
                        style={{
                          color: "#9295A8",
                          fontSize: "13px",
                          margin: "0 0 12px",
                        }}
                      >
                        Project: {getProjectName(incident.projectId)}
                      </p>

                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          flexWrap: "wrap",
                        }}
                      >
                        <span
                          style={{
                            color: getSeverityColor(incident.severity),
                            background: "#1B1D2A",
                            padding: "5px 10px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            textTransform: "capitalize",
                          }}
                        >
                          {incident.severity} Severity
                        </span>

                        <span
                          style={{
                            color: getStatusColor(incident.status),
                            background: "#1B1D2A",
                            padding: "5px 10px",
                            borderRadius: "20px",
                            fontSize: "12px",
                          }}
                        >
                          {incident.status.replace("_", " ")}
                        </span>
                      </div>

                      {incident.description && (
                        <p
                          style={{
                            color: "#B8B9C9",
                            fontSize: "13px",
                            lineHeight: 1.6,
                            marginTop: "14px",
                          }}
                        >
                          {incident.description}
                        </p>
                      )}

                      <p style={{ color: "#666B80", fontSize: "11px" }}>
                        Created:{" "}
                        {new Date(incident.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => handleEdit(incident)}
                        style={{
                          ...buttonStyle,
                          padding: "8px 13px",
                        }}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(incident.id)}
                        style={{
                          ...buttonStyle,
                          padding: "8px 13px",
                          background: "#B83245",
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
