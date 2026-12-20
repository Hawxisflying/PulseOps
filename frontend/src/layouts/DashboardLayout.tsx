import {
  Activity,
  LayoutDashboard,
  Globe,
  AlertTriangle,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";

const navigation = [
  { name: "Overview", path: "/", icon: LayoutDashboard },
  { name: "Endpoints", path: "/endpoints", icon: Globe },
  { name: "Incidents", path: "/incidents", icon: AlertTriangle },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {open && (
        <div
          className="fixed inset-0 bg-black/60 z-30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-zinc-800 bg-zinc-950 flex flex-col transition-transform ${open ? "translate-x-0" : "-translate-x-full"
          } md:translate-x-0`}
      >
        <div className="p-6 flex items-center gap-3">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <Activity size={24} className="text-black" />
          </div>
          <span className="font-bold text-xl">PulseOps</span>

          <button
            className="ml-auto md:hidden"
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 mt-6">
          <p className="text-xs text-zinc-500 px-3 mb-3 uppercase tracking-wider">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map(item => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-lg text-sm ${isActive
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "text-zinc-400 hover:bg-zinc-900"
                  }`
                }
              >
                <item.icon size={19} />
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-zinc-800 p-4">
          <p className="font-medium text-sm">{user?.name}</p>
          <p className="text-xs text-zinc-500 truncate mt-1">
            {user?.email}
          </p>

          <button
            onClick={logout}
            className="flex items-center gap-2 text-zinc-400 hover:text-red-400 mt-4 text-sm"
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="md:ml-64">
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button
              className="md:hidden"
              onClick={() => setOpen(true)}
            >
              <Menu size={22} />
            </button>

            <span className="text-sm text-zinc-400">
              Monitoring workspace
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${connected
                  ? "bg-emerald-500 animate-pulse"
                  : "bg-red-500"
                }`}
            />
            <span className={
              connected ? "text-emerald-400" : "text-red-400"
            }>
              {connected ? "System connected" : "Disconnected"}
            </span>
          </div>  
        </header>

        <main className="p-5 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}