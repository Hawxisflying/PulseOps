import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import api from "../services/api";
import type { Incident } from "../types";
import { useSocket } from "../context/SocketContext";

export default function Incidents() {
  const { socket } = useSocket();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await api.get("/analytics/incidents");

        if (active) {
          setIncidents(res.data.data);
          setError("");
        }
      } catch {
        if (active) {
          setError("Unable to load incidents.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    socket?.on("incident:notification", load);
    socket?.on("connect", load);

    const timer = setInterval(load, 15000);

    return () => {
      active = false;
      clearInterval(timer);
      socket?.off("incident:notification", load);
      socket?.off("connect", load);
    };
  }, [socket]);

  const openCount = incidents.filter(i => i.status === "open").length;
  const resolvedCount = incidents.filter(i => i.status === "resolved").length;

  const filtered = incidents.filter(
    incident => filter === "all" || incident.status === filter
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Incidents</h1>
        <p className="text-zinc-400 text-sm mt-2">
          Track API failures and automatic recoveries.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Recent incidents", value: incidents.length },
          { label: "Open incidents", value: openCount },
          { label: "Resolved incidents", value: resolvedCount },
        ].map(item => (
          <div
            key={item.label}
            className="border border-zinc-800 rounded-xl p-5 bg-zinc-900/40"
          >
            <p className="text-sm text-zinc-400">{item.label}</p>
            <p className="text-3xl font-bold mt-3">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        {["all", "open", "resolved"].map(item => (
          <button
            key={item}
            onClick={() => setFilter(item)}
            className={`capitalize px-4 py-2 rounded-lg text-sm ${filter === item
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-zinc-900 text-zinc-400"
              }`}
          >
            {item}
          </button>
        ))}
      </div>

      {error && <p className="text-red-400">{error}</p>}
      {loading && <p className="text-zinc-400">Loading incidents...</p>}

      {!loading && !filtered.length && (
        <div className="border border-zinc-800 rounded-xl p-10 text-center text-zinc-400">
          No incidents found.
        </div>
      )}

      {filtered.map(incident => (
        <div
          key={incident._id}
          className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5"
        >
          <div className="flex items-center gap-3">
            {incident.status === "open" ? (
              <AlertTriangle className="text-red-400" />
            ) : (
              <CheckCircle2 className="text-emerald-400" />
            )}

            <h2 className="font-semibold">
              {incident.endpointId?.name || "Deleted endpoint"}
            </h2>

            <span
              className={`ml-auto uppercase text-xs ${incident.status === "open"
                ? "text-red-400"
                : "text-emerald-400"
                }`}
            >
              {incident.status}
            </span>
          </div>

          <p className="text-zinc-400 text-sm mt-3">
            {incident.reason}
          </p>

          <div className="grid sm:grid-cols-3 gap-4 mt-5 text-sm">
            <div>
              <p className="text-zinc-500">Started</p>
              <p className="mt-1">
                {new Date(incident.startedAt).toLocaleString()}
              </p>
            </div>

            <div>
              <p className="text-zinc-500">Resolved</p>
              <p className="mt-1">
                {incident.resolvedAt
                  ? new Date(incident.resolvedAt).toLocaleString()
                  : "Ongoing"}
              </p>
            </div>

            <div>
              <p className="text-zinc-500 flex items-center gap-1">
                <Clock size={14} /> Duration
              </p>
              <p className="mt-1">
                {incident.duration != null
                  ? `${Math.floor(incident.duration / 60)}m ${incident.duration % 60}s`
                  : "Ongoing"}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}