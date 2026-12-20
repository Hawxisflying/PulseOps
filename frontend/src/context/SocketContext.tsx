import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import { toast } from "sonner";
import { useAuth } from "./AuthContext";

interface IncidentNotification {
  endpointId: string;
  name: string;
  status: "open" | "resolved";
  message: string;
}

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false,
});

export function SocketProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { token } = useAuth();

  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) return;

    const connection = io(
      import.meta.env.VITE_SOCKET_URL,
      {
        auth: { token },
        autoConnect: false,
      }
    );

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onIncident = (data: IncidentNotification) => {
      if (data.status === "open") {
        toast.error(`${data.name} is down`, {
          description: data.message,
          duration: 6000,
        });
      } else {
        toast.success(`${data.name} recovered`, {
          description: data.message,
          duration: 5000,
        });
      }
    };

    connection.on("connect", onConnect);
    connection.on("disconnect", onDisconnect);
    connection.on("connect_error", onDisconnect);
    connection.on("incident:notification", onIncident);

    setSocket(connection);
    connection.connect();

    return () => {
      connection.removeAllListeners();
      connection.disconnect();
      setSocket(null);
      setConnected(false);
      toast.dismiss();
    };
  }, [token]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}