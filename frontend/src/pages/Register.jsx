import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../context/AuthContext";
import { User, Mail, Lock, Briefcase, ArrowRight } from "lucide-react";

export default function Register() {
  const navigate = useNavigate();
  const { user, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Full name must have at least 2 characters.");
      return;
    }

    if (password.length < 6) {
      setError("Password must have at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        jobTitle: jobTitle.trim() || undefined,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <p className="mb-2 text-sm text-slate-500">Get Started</p>

      <h2 className="text-[26px] font-bold leading-tight text-[#24264E]">
        Create your FocusFlow account!
      </h2>

      <p className="mt-1 text-sm font-semibold text-[#24264E]">
        Start building better habits today.
      </p>

      <h3 className="mb-5 mt-6 text-lg font-bold text-[#24264E]">Sign Up</h3>

      <form onSubmit={handleRegister} className="space-y-3">
        <div className="flex items-center rounded-lg bg-[#F5F6F8] px-3">
          <User size={16} className="text-slate-400" />
          <input
            required
            placeholder="Enter your full name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center rounded-lg bg-[#F5F6F8] px-3">
          <Mail size={16} className="text-slate-400" />
          <input
            type="email"
            required
            placeholder="Enter your email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center rounded-lg bg-[#F5F6F8] px-3">
          <Briefcase size={16} className="text-slate-400" />
          <input
            placeholder="Job title (optional, e.g. Software Developer)"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
            className="w-full bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center rounded-lg bg-[#F5F6F8] px-3">
          <Lock size={16} className="text-slate-400" />
          <input
            type="password"
            required
            placeholder="Create password (min 6 chars)"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        <div className="flex items-center rounded-lg bg-[#F5F6F8] px-3">
          <Lock size={16} className="text-slate-400" />
          <input
            type="password"
            required
            placeholder="Confirm password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-transparent px-3 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-md bg-red-50 p-2 text-xs text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#211B65] py-3 text-sm font-semibold text-white transition hover:bg-indigo-800 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
          {!loading && <ArrowRight size={15} />}
        </button>
      </form>

      <div className="relative my-6 flex items-center">
        <div className="h-px flex-1 bg-slate-300" />
        <span className="absolute left-1/2 -translate-x-1/2 rounded-full bg-[#211B65] px-3 py-1 text-[9px] text-white">
          OR
        </span>
      </div>

      <div className="text-center">
        <Link
          to="/login"
          className="inline-block rounded-full border border-[#292477] px-5 py-2 text-xs font-medium text-[#292477] transition hover:bg-[#292477] hover:text-white"
        >
          Already have an account? Sign In
        </Link>
      </div>
    </AuthLayout>
  );
}
