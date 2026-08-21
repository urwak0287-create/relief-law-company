import { useState } from "react";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/admin/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const result = await response.json();

      console.log("ADMIN LOGIN RESPONSE:", result);

      if (!response.ok || !result.success) {
        setError(
          result.message || "Invalid admin login."
        );
        return;
      }

      // Admin login successful
      localStorage.setItem("isAdmin", "true");

      alert("Admin Login Successful!");

    } catch (error) {
      console.error("LOGIN ERROR:", error);

      setError(
        "Backend se connection nahi ho raha. Please check port 5000."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-page">

      <div className="admin-card">

        <div className="admin-logo">
          ⚖
        </div>

        <h1>RELIEF LAW COMPANY</h1>

        <p className="admin-subtitle">
          Administrator Login
        </p>

        {error && (
          <div className="admin-error">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>

          <div className="admin-field">
            <label>Admin Email</label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Admin email"
              required
            />
          </div>

          <div className="admin-field">
            <label>Password</label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              placeholder="Admin password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="admin-login-button"
          >
            {loading
              ? "Signing in..."
              : "Admin Login →"}
          </button>

        </form>

      </div>

    </div>
  );
}

export default AdminLogin;