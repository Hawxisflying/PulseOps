export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface Endpoint {
  _id: string;
  name: string;
  url: string;
  method: "GET" | "HEAD";
  interval: number;
  timeout: number;
  expectedStatus: number;
  status: "up" | "down" | "unknown";
  isActive: boolean;
  lastCheckedAt: string | null;
  responseTime: number | null;
}

export interface DashboardStats {
  totalEndpoints: number;
  activeEndpoints: number;
  upEndpoints: number;
  downEndpoints: number;
  openIncidents: number;
  totalChecks: number;
  uptime: number | null;
  avgResponseTime: number | null;
}

export interface MonitorLog {
  _id: string;
  endpointId: string;
  status: "up" | "down";
  statusCode: number | null;
  responseTime: number;
  errorMessage: string | null;
  checkedAt: string;
}

export interface Incident {
  _id: string;
  endpointId: {
    _id: string;
    name: string;
    url: string;
  } | null;
  status: "open" | "resolved";
  reason: string;
  startedAt: string;
  resolvedAt: string | null;
  duration: number | null;
}