import { useState } from "react";
import type { FormEvent } from "react";
import { Activity, ArrowRight, LoaderCircle } from "lucide-react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export default function AuthPage({
  isRegister = false,
}: {
  isRegister?: boolean;
}) {
  const { login, register, token, user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (token && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await register(name, email, password);

        toast.success("Account created successfully!", {
          description: "Please sign in to continue.",
        });

        setName("");
        setEmail("");
        setPassword("");
        setShowPassword(false);

        navigate("/login", { replace: true });
      } else {
        await login(email, password);
        navigate("/", { replace: true });
      }
      
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? err.response?.data?.message || "Unable to connect"
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm outline-none focus:border-emerald-500";

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-zinc-950">
      <div className="w-full max-w-md">
        <div className="flex justify-center items-center gap-3 mb-8">
          <div className="bg-emerald-500 rounded-xl p-3">
            <Activity className="text-black" size={28} />
          </div>
          <h1 className="text-3xl font-bold">PulseOps</h1>
        </div>

        <div className="border border-zinc-800 rounded-2xl p-8 bg-zinc-900/40">
          <h2 className="text-2xl font-semibold">
            {isRegister ? "Create your account" : "Welcome back"}
          </h2>

          <p className="text-zinc-400 text-sm mt-2 mb-6">
            Monitor your APIs. Stay ahead of incidents.
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div>
                <label className="text-sm block mb-2">Full name</label>
                <input
                  className={inputClass}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  minLength={2}
                  placeholder="Your name"
                />
              </div>
            )}

            <div>
              <label className="text-sm block mb-2">Email address</label>
              <input
                className={inputClass}
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>


            <div>
              <label className="text-sm block mb-2">Password</label>

              <div className="relative">
                <input
                  className={`${inputClass} pr-12`}
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  minLength={isRegister ? 8 : 1}
                  placeholder="Enter your password"
                  autoComplete={isRegister ? "new-password" : "current-password"}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  className="absolute inset-y-0 right-0 z-10 flex items-center justify-center px-4 text-zinc-400 hover:text-white cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <button
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-semibold rounded-lg py-3 flex items-center justify-center gap-2"
            >
              {loading ? (
                <LoaderCircle className="animate-spin" size={18} />
              ) : (
                <>
                  {isRegister ? "Create account" : "Sign in"}
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-zinc-400 mt-6">
            {isRegister ? "Already registered? " : "New to PulseOps? "}
            <Link
              className="text-emerald-400"
              to={isRegister ? "/login" : "/register"}
            >
              {isRegister ? "Sign in" : "Create account"}
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-zinc-500 mt-6">
          API Monitoring & Incident Management Platform
        </p>
      </div >
    </div >
  );
}