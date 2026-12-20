import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { Toaster } from "sonner";
import { AuthProvider } from "./context/AuthContext";
import { SocketProvider } from "./context/SocketContext";

import ProtectedRoute from "./components/ProtectedRoute";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import DashboardLayout from "./layouts/DashboardLayout";
import Endpoints from "./pages/Endpoints";
import Incidents from "./pages/Incidents";
import EndpointDetails from "./pages/EndpointDetails";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <Toaster
            theme="dark"
            position="top-right"
            richColors
            closeButton
            duration={5000}
          />

          <Routes>
            <Route
              path="/login"
              element={<AuthPage key="login" />}
            />

            <Route
              path="/register"
              element={<AuthPage key="register" isRegister />}
            />

            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="/endpoints" element={<Endpoints />} />
                <Route
                  path="/endpoints/:id"
                  element={<EndpointDetails />}
                />
                <Route path="/incidents" element={<Incidents />} />
              </Route>
            </Route>

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;