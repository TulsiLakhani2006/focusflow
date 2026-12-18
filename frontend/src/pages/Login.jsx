import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { Mail, Lock, ArrowRight } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const { user, login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      await login({ email: email.trim(), password });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    setError("");
    setMessage(
      "Passwords are managed securely by your FocusFlow account. Sign in to update your password in Profile settings, or contact your workspace admin to reset it."
    );
  };

  return (
    <AuthLayout>
      <p className="text-lg font-light text-[#24264E]">Get Started</p>

      <h2 className="mt-1 text-[17px] font-semibold leading-snug text-[#24264E]">
        Welcome to FocusFlow!
        <br />
        Your personal productivity and motivation platform.
      </h2>

      <h3 className="mb-4 mt-9 text-lg font-semibold text-[#24264E]">Sign In</h3>

      <form onSubmit={handleLogin} className="w-full space-y-4">
        <div className="flex h-12 w-full items-center gap-3 rounded-lg border border-slate-200 bg-[#F7F8FA] px-4 focus-within:border-indigo-500">
          <Mail size={17} className="shrink-0 text-slate-400" />
          <input
            type="email"
            required
            placeholder="Enter your email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-full w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex h-12 w-full items-center gap-3 rounded-lg border border-slate-200 bg-[#F7F8FA] px-4 focus-within:border-indigo-500">
          <Lock size={17} className="shrink-0 text-slate-400" />
          <input
            type="password"
            required
            placeholder="Enter your password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-full w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="w-auto text-xs font-medium text-indigo-700 hover:underline"
          >
            Forgot Password?
          </button>
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        {message && (
          <p className="rounded-md bg-indigo-50 p-3 text-xs text-indigo-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#211B65] text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      <div className="relative my-6 flex items-center">
        <div className="h-px flex-1 bg-slate-400" />
        <span className="absolute left-1/2 -translate-x-1/2 rounded-sm bg-[#211B65] px-2 py-[1px] text-[7px] font-medium text-white">
          OR
        </span>
      </div>

      <Link
        to="/register"
        className="inline-block rounded-full border border-indigo-500 px-4 py-1.5 text-[11px] font-medium text-indigo-600 transition hover:bg-indigo-600 hover:text-white"
      >
        Don't have an account? Sign Up
      </Link>
    </AuthLayout>
  );
}
