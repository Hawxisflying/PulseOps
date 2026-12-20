import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import api from "../services/api";
import type { Endpoint, MonitorLog } from "../types";
import { useSocket } from "../context/SocketContext";

interface HistoryData {
  endpoint: Endpoint;
  totalChecks: number;
  uptime: number | null;
  avgResponseTime: number | null;
  minResponseTime: number | null;
  maxResponseTime: number | null;
  logs: MonitorLog[];
}

export default function EndpointDetails() {
  const { id } = useParams();
  const { socket } = useSocket();
  const [data, setData] = useState<HistoryData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const res = await api.get(
          `/analytics/endpoints/${id}/history`
        );

        if (active) {
          setData(res.data.data);
          setError("");
        }
      } catch {
        if (active) {
          setError("Unable to load endpoint analytics.");
        }
      }
    };

    const onMonitorUpdate = (
      event: { endpointId: string }
    ) => {
      if (event.endpointId === id) {
        void load();
      }
    };

    void load();

    socket?.on("monitor:update", onMonitorUpdate);
    socket?.on("connect", load);

    const timer = setInterval(load, 15000);

    return () => {
      active = false;
      clearInterval(timer);
      socket?.off("monitor:update", onMonitorUpdate);
      socket?.off("connect", load);
    };
  }, [id, socket]);
  
  if (error) {
    return (
      <div className="space-y-4">
        <Link to="/endpoints" className="text-emerald-400">
          Back to endpoints
        </Link>
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  if (!data) {
    return <p className="text-zinc-400">Loading analytics...</p>;
  }

  const chartData = [...data.logs].reverse().map(log => ({
    time: new Date(log.checkedAt).toLocaleTimeString(),
    latency: log.responseTime,
  }));

  const formatMs = (value: number | null) =>
    value != null ? `${value} ms` : "—";

  const cards = [
    {
      label: "Uptime (24h)",
      value: data.uptime != null ? `${data.uptime}%` : "—",
    },
    { label: "Average latency", value: formatMs(data.avgResponseTime) },
    { label: "Minimum latency", value: formatMs(data.minResponseTime) },
    { label: "Maximum latency", value: formatMs(data.maxResponseTime) },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/endpoints"
        className="flex items-center gap-2 text-zinc-400 text-sm"
      >
        <ArrowLeft size={18} /> Back to endpoints
      </Link>

      <div>
        <h1 className="text-3xl font-bold">{data.endpoint.name}</h1>
        <p className="text-zinc-400 text-sm mt-2 break-all">
          {data.endpoint.url}
        </p>
      </div>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {cards.map(card => (
          <div
            key={card.label}
            className="border border-zinc-800 rounded-xl p-5 bg-zinc-900/40"
          >
            <p className="text-sm text-zinc-400">{card.label}</p>
            <p className="text-2xl font-bold mt-3">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="border border-zinc-800 rounded-xl p-5">
        <h2 className="font-semibold mb-2">Response time</h2>
        <p className="text-zinc-500 text-sm mb-6">
          Latency across the latest 100 monitoring checks.
        </p>

        {chartData.length ? (
          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="latency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid stroke="#27272a" strokeDasharray="3 3" />
                <XAxis dataKey="time" stroke="#71717a" fontSize={11} />
                <YAxis stroke="#71717a" fontSize={11} unit="ms" />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#18181b",
                    border: "1px solid #3f3f46",
                    borderRadius: "8px",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="latency"
                  name="Response time (ms)"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#latency)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-zinc-500 py-10 text-center">
            Waiting for monitoring data.
          </p>
        )}
      </div>

      <div className="border border-zinc-800 rounded-xl overflow-hidden">
        <h2 className="font-semibold p-5">Monitoring history</h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-900 text-zinc-400">
              <tr>
                {["Time", "Status", "HTTP code", "Latency", "Error"].map(
                  label => (
                    <th key={label} className="p-4">{label}</th>
                  )
                )}
              </tr>
            </thead>

            <tbody>
              {data.logs.map(log => (
                <tr key={log._id} className="border-t border-zinc-800">
                  <td className="p-4">
                    {new Date(log.checkedAt).toLocaleString()}
                  </td>
                  <td
                    className={`p-4 uppercase ${log.status === "up"
                        ? "text-emerald-400"
                        : "text-red-400"
                      }`}
                  >
                    {log.status}
                  </td>
                  <td className="p-4">{log.statusCode ?? "—"}</td>
                  <td className="p-4">{log.responseTime} ms</td>
                  <td className="p-4 text-zinc-400">
                    {log.errorMessage || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}