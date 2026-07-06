import { useState } from "react";
import supabase from "../supabaseClient";

function LoginForm() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setEmail("");
    setPassword("");
  };

  const toggleMode = () => {
    setIsSignup((prev) => !prev);
    setMessage({ type: "", text: "" });
    resetForm();
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });
    setLoading(true);

    const cleanEmail = email.trim();

    const { error } = isSignup
      ? await supabase.auth.signUp({
          email: cleanEmail,
          password,
        })
      : await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

    if (error) {
      setMessage({ type: "error", text: error.message });
      setLoading(false);
      return;
    }

    if (isSignup) {
      setMessage({
        type: "success",
        text: "Signup successful. Please login.",
      });
      setIsSignup(false);
      resetForm();
    } else {
      resetForm();
    }

    setLoading(false);
  };

  return (
    <div className="auth-shell">
      <div className="flag-strip">
        <div className="flag-saffron" />
        <div className="flag-white" />
        <div className="flag-green" />
      </div>

      <div className="auth-card">
        <div className="auth-badge">TN Scheme Eligibility Portal</div>
        <h1 className="auth-title">Citizen Access</h1>
        <p className="auth-subtitle">
          Sign in to manage your profile and view eligible schemes.
        </p>

        <form onSubmit={handleAuth} className="auth-form" autoComplete="off">
          <label className="field-label">Email Address</label>
          <input
            key={isSignup ? "signup-email" : "login-email"}
            className="text-input"
            type="email"
            name="user_email"
            placeholder="Enter email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            required
          />

          <label className="field-label">Password</label>
          <input
            key={isSignup ? "signup-password" : "login-password"}
            className="text-input"
            type="password"
            name="user_password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          {message.text ? (
            <div
              className={`auth-message ${
                message.type === "error"
                  ? "auth-message-error"
                  : "auth-message-success"
              }`}
            >
              {message.text}
            </div>
          ) : null}

          <button type="submit" className="primary-btn auth-btn" disabled={loading}>
            {loading
              ? isSignup
                ? "Creating Account..."
                : "Logging in..."
              : isSignup
              ? "Create Account"
              : "Login"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New user?"}{" "}
          <span className="auth-link" onClick={toggleMode}>
            {isSignup ? "Login here" : "Create account"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default LoginForm;