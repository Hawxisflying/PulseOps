import { useEffect, useState } from "react";
import {
  Activity,
  Globe,
  CheckCircle2,
  AlertTriangle,
  Clock,
  TrendingUp,
} from "lucide-react";
import { useSocket } from "../context/SocketContext";
import api from "../services/api";
import type { DashboardStats, Endpoint } from "../types";

export default function Dashboard() {
  const { socket, connected } = useSocket();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [endpoints, setEndpoints] = useState<Endpoint[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const [dashboard, endpointResponse] =
          await Promise.all([
            api.get("/analytics/dashboard"),
            api.get("/endpoints"),
          ]);

        if (!active) return;

        setStats(dashboard.data.data);

        const items =
          endpointResponse.data.endpoints ??
          endpointResponse.data.data ??
          [];

        setEndpoints(Array.isArray(items) ? items : []);
        setError("");
      } catch {
        if (active) {
          setError("Unable to load monitoring data.");
        }
      }
    };

    void loadData();

    socket?.on("connect", loadData);
    socket?.on("monitor:update", loadData);

    const timer = setInterval(loadData, 30000);

    return () => {
      active = false;
      clearInterval(timer);
      socket?.off("connect", loadData);
      socket?.off("monitor:update", loadData);
    };
  }, [socket]);

  const cards = [
    {
      label: "Total endpoints",
      value: stats?.totalEndpoints ?? "—",
      icon: Globe,
      color: "text-blue-400",
    },
    {
      label: "Operational",
      value: stats?.upEndpoints ?? "—",
      icon: CheckCircle2,
      color: "text-emerald-400",
    },
    {
      label: "Open incidents",
      value: stats?.openIncidents ?? "—",
      icon: AlertTriangle,
      color: "text-red-400",
    },
    {
      label: "Uptime (24h)",
      value: stats?.uptime != null ? `${stats.uptime}%` : "—",
      icon: TrendingUp,
      color: "text-emerald-400",
    },
    {
      label: "Avg. response time",
      value: stats?.avgResponseTime != null
        ? `${stats.avgResponseTime} ms`
        : "—",
      icon: Clock,
      color: "text-purple-400",
    },
    {
      label: "Total checks (24h)",
      value: stats?.totalChecks ?? "—",
      icon: Activity,
      color: "text-cyan-400",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Overview</h1>
          <p className="text-zinc-400 mt-2 text-sm">
            Real-time API health and performance monitoring.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <span
            className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-500" : "bg-zinc-500"
              }`}
          />
          {connected ? "Live monitoring" : "Connecting"}
        </div>
      </div>

      {error && (
        <div className="text-red-400 bg-red-500/10 p-4 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map(card => (
          <div
            key={card.label}
            className="border border-zinc-800 bg-zinc-900/40 rounded-xl p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">
                {card.label}
              </span>
              <card.icon size={20} className={card.color} />
            </div>

            <p className="text-3xl font-semibold mt-4">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="border border-zinc-800 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-zinc-800">
          <h2 className="font-semibold">Endpoint status</h2>
          <p className="text-sm text-zinc-500 mt-1">
            Latest health checks across your monitored APIs.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                {["Endpoint", "Status", "Latency", "Last checked"].map(
                  label => (
                    <th key={label} className="p-4 font-medium">
                      {label}
                    </th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {endpoints.map(endpoint => (
                <tr
                  key={endpoint._id}
                  className="border-t border-zinc-800"
                >
                  <td className="p-4">
                    <p className="font-medium">{endpoint.name}</p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {endpoint.url}
                    </p>
                  </td>

                  <td className="p-4">
                    <span
                      className={`uppercase text-xs font-medium ${endpoint.status === "up"
                          ? "text-emerald-400"
                          : endpoint.status === "down"
                            ? "text-red-400"
                            : "text-zinc-400"
                        }`}
                    >
                      {endpoint.isActive ? endpoint.status : "Paused"}
                    </span>
                  </td>

                  <td className="p-4">
                    {endpoint.responseTime != null
                      ? `${endpoint.responseTime} ms`
                      : "—"}
                  </td>

                  <td className="p-4 text-zinc-400">
                    {endpoint.lastCheckedAt
                      ? new Date(endpoint.lastCheckedAt).toLocaleString()
                      : "Not checked"}
                  </td>
                </tr>
              ))}

              {!endpoints.length && (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-zinc-500">
                    No endpoints to display.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}