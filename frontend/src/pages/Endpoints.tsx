import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Plus, Pencil, Trash2, Pause, Play, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import axios from "axios";
import api from "../services/api";
import type { Endpoint } from "../types";
import { useSocket } from "../context/SocketContext";

const initialForm = {
  name: "",
  url: "",
  method: "GET" as "GET" | "HEAD",
  interval: 60,
  timeout: 5000,
  expectedStatus: 200,
  isActive: true,
};

export default function Endpoints() {
  const { socket } = useSocket();
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const showError = (err: unknown) => {
    setError(
      axios.isAxiosError(err)
        ? err.response?.data?.message || "Request failed"
        : "Something went wrong"
    );
  };

  const loadEndpoints = async () => {
    try {
      const res = await api.get("/endpoints");
      setEndpoints(res.data.endpoints ?? res.data.data ?? []);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEndpoints();

    socket?.on("monitor:update", loadEndpoints);
    socket?.on("connect", loadEndpoints);

    const timer = setInterval(loadEndpoints, 15000);

    return () => {
      clearInterval(timer);
      socket?.off("monitor:update", loadEndpoints);
      socket?.off("connect", loadEndpoints);
    };
  }, [socket]);

  const openCreate = () => {
    setEditing(null);
    setForm(initialForm);
    setError("");
    setShowForm(true);
  };

  const openEdit = (endpoint: Endpoint) => {
    setEditing(endpoint._id);
    setForm({
      name: endpoint.name,
      url: endpoint.url,
      method: endpoint.method,
      interval: endpoint.interval,
      timeout: endpoint.timeout,
      expectedStatus: endpoint.expectedStatus,
      isActive: endpoint.isActive,
    });
    setError("");
    setShowForm(true);
  };

  const saveEndpoint = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      if (editing) {
        await api.patch(`/endpoints/${editing}`, form);
      } else {
        await api.post("/endpoints", form);
      }

      setShowForm(false);
      await loadEndpoints();
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const toggleEndpoint = async (endpoint: Endpoint) => {
    try {
      setError("");
      await api.patch(`/endpoints/${endpoint._id}`, {
        isActive: !endpoint.isActive
      });
      await loadEndpoints();
    } catch (err) {
      showError(err);
    }
  };

  const deleteEndpoint = async (id: string) => {
    if (!window.confirm(
      "Delete this endpoint and all its monitoring history?"
    )) return;

    try {
      setError("");
      await api.delete(`/endpoints/${id}`);
      await loadEndpoints();
    } catch (err) {
      showError(err);
    }
  };

  const inputClass =
    "w-full bg-zinc-950 border border-zinc-700 rounded-lg p-3 text-sm outline-none focus:border-emerald-500";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Endpoints</h1>
          <p className="text-zinc-400 text-sm mt-2">
            Configure and manage your monitored APIs.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="bg-emerald-500 text-black font-medium px-4 py-3 rounded-lg flex items-center gap-2"
        >
          <Plus size={18} /> Add endpoint
        </button>
      </div>

      {error && (
        <div className="text-red-400 bg-red-500/10 p-3 rounded-lg">
          {error}
        </div>
      )}

      {showForm && (
        <div className="border border-zinc-800 bg-zinc-900 rounded-xl p-6">
          <h2 className="text-xl font-semibold mb-5">
            {editing ? "Edit endpoint" : "New endpoint"}
          </h2>

          <form onSubmit={saveEndpoint} className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Name</label>
              <input
                className={inputClass}
                required
                minLength={2}
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="Production API"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">API URL</label>
              <input
                className={inputClass}
                type="url"
                required
                value={form.url}
                onChange={e => setForm({ ...form, url: e.target.value })}
                placeholder="https://api.example.com/health"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-2">HTTP method</label>
                <select
                  className={inputClass}
                  value={form.method}
                  onChange={e =>
                    setForm({
                      ...form,
                      method: e.target.value as "GET" | "HEAD",
                    })
                  }
                >
                  <option>GET</option>
                  <option>HEAD</option>
                </select>
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Check interval (seconds)
                </label>
                <input
                  className={inputClass}
                  type="number"
                  min={30}
                  max={86400}
                  required
                  value={form.interval}
                  onChange={e =>
                    setForm({ ...form, interval: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="block text-sm mb-2">Timeout (ms)</label>
                <input
                  className={inputClass}
                  type="number"
                  min={1000}
                  max={30000}
                  required
                  value={form.timeout}
                  onChange={e =>
                    setForm({ ...form, timeout: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="block text-sm mb-2">
                  Expected HTTP status
                </label>
                <input
                  className={inputClass}
                  type="number"
                  min={100}
                  max={599}
                  required
                  value={form.expectedStatus}
                  onChange={e =>
                    setForm({ ...form, expectedStatus: Number(e.target.value) })
                  }
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                disabled={saving}
                className="bg-emerald-500 text-black px-5 py-2 rounded-lg font-medium"
              >
                {saving ? "Saving..." : "Save endpoint"}
              </button>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border border-zinc-700 px-5 py-2 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading && <p className="text-zinc-400">Loading endpoints...</p>}

      {!loading && endpoints.length === 0 && (
        <div className="border border-zinc-800 rounded-xl p-10 text-center text-zinc-400">
          Add your first endpoint to start monitoring.
        </div>
      )}

      <div className="grid xl:grid-cols-2 gap-4">
        {endpoints.map(endpoint => (
          <div
            key={endpoint._id}
            className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5"
          >
            <div className="flex justify-between gap-3">
              <h2 className="font-semibold">{endpoint.name}</h2>
              <span
                className={`text-xs font-medium uppercase ${!endpoint.isActive
                  ? "text-zinc-400"
                  : endpoint.status === "up"
                    ? "text-emerald-400"
                    : endpoint.status === "down"
                      ? "text-red-400"
                      : "text-zinc-400"
                  }`}
              >
                {endpoint.isActive ? endpoint.status : "Paused"}
              </span>
            </div>

            <p className="text-zinc-500 text-sm mt-2 break-all">
              {endpoint.url}
            </p>

            <div className="grid grid-cols-3 gap-3 my-5 text-sm">
              <div>
                <p className="text-zinc-500">Method</p>
                <p className="mt-1">{endpoint.method}</p>
              </div>
              <div>
                <p className="text-zinc-500">Latency</p>
                <p className="mt-1">
                  {endpoint.responseTime != null
                    ? `${endpoint.responseTime} ms`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-zinc-500">Interval</p>
                <p className="mt-1">{endpoint.interval}s</p>
              </div>
            </div>

            <div className="border-t border-zinc-800 pt-4 flex flex-wrap gap-4 items-center">
              <Link
                to={`/endpoints/${endpoint._id}`}
                className="flex items-center gap-2 text-emerald-400 text-sm"
              >
                <Activity size={17} /> Analytics
              </Link>

              <button
                title="Edit"
                onClick={() => openEdit(endpoint)}
                className="text-zinc-400 hover:text-white"
              >
                <Pencil size={17} />
              </button>

              <button
                title={endpoint.isActive ? "Pause" : "Resume"}
                onClick={() => toggleEndpoint(endpoint)}
                className="text-yellow-400"
              >
                {endpoint.isActive ? <Pause size={17} /> : <Play size={17} />}
              </button>

              <button
                title="Delete"
                onClick={() => deleteEndpoint(endpoint._id)}
                className="text-red-400 ml-auto"
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}