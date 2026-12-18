import Wordmark from "../components/Wordmark";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login({ register = false }) {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(
        register ? "/auth/register" : "/auth/login",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      login(data.token);
      navigate(data.user.role === "admin" ? "/admin" : "/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to connect. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth shop">
      <form key={String(register)} onSubmit={submit}>
        <Link className="logo" to="/">
          <Wordmark />
        </Link>
        <h1>{register ? "Create account" : "Welcome back"}</h1>
        {register && (
          <label>
            Full name
            <input name="name" autoComplete="name" required />
          </label>
        )}
        <label>
          Email
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            minLength={register ? 8 : undefined}
            autoComplete={register ? "new-password" : "current-password"}
            required
          />
        </label>
        {register && <small>Use at least 8 characters.</small>}
        {error && <p role="alert">{error}</p>}
        <button className="cta" disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
        </button>
        <Link
          onClick={() => setError("")}
          to={register ? "/login" : "/register"}
        >
          {register
            ? "Already registered? Sign in"
            : "New here? Create an account"}
        </Link>
      </form>
    </main>
  );
}
