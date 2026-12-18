import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import PageHeading from "../components/PageHeading";
import { registerUser } from "../services/authApi";
import { useAuth } from "../context/AuthContext";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await registerUser(formData);
      login(res.data.user, res.data.token);

      if (res.data.user.role === "owner") {
        navigate("/admin/dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "0.7rem",
    marginTop: "0.35rem",
    borderRadius: "8px",
    border: "1px solid var(--color-border)",
    fontSize: "1rem",
  };

  return (
    <div className="container" style={{ maxWidth: "440px", margin: "2rem auto" }}>
      <PageHeading title="Register" subtitle="Naya account banayein" />

      <form
        onSubmit={handleSubmit}
        style={{
          background: "var(--color-card-bg)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-card)",
          padding: "1.5rem",
          boxShadow: "var(--shadow-card)",
        }}
      >
        {error && (
          <p style={{ color: "var(--color-danger)", marginBottom: "1rem", fontSize: "0.9rem" }}>
            {error}
          </p>
        )}

        <div style={{ marginBottom: "1rem" }}>
          <label>Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Aman Tiwari"
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label>Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="example@gmail.com"
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Kam se kam 6 characters"
            minLength={6}
            required
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "1.25rem" }}>
          <label>Account Type</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            style={inputStyle}
          >
            <option value="user">Customer (User)</option>
            <option value="owner">Store Owner (Admin)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "0.75rem",
            background: "var(--color-primary)",
            color: "#fff",
            border: "none",
            borderRadius: "8px",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p style={{ marginTop: "1rem", textAlign: "center", fontSize: "0.9rem" }}>
          Pehle se account hai? <Link to="/login">Login karein</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;