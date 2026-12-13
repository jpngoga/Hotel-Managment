import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BedDouble,
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { apiRequest } from "../../services/api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    username: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await apiRequest("/accounts/register/", {
        method: "POST",
        body: JSON.stringify({
          full_name: formData.full_name,
          email: formData.email,
          username: formData.username,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      navigate("/login", {
        state: {
          registrationSuccess: true,
        },
      });
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-card">
        <div className="register-brand">
          <div className="register-icon">
            <BedDouble size={30} />
          </div>
          <h1>GrandStay</h1>
          <p>Experience Comfort. Discover Luxury.</p>
        </div>

        <div className="register-heading">
          <h2>Create Your Account</h2>
          <p>Join GrandStay and prepare for your next stay.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <div className="register-input">
            <User size={19} />
            <input
              type="text"
              name="full_name"
              placeholder="Enter your first and last name"
              value={formData.full_name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <label>Email Address</label>
          <div className="register-input">
            <Mail size={19} />
            <input
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <label>Username</label>
          <div className="register-input">
            <User size={19} />
            <input
              type="text"
              name="username"
              placeholder="Choose a username"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </div>

          <label>
            Phone Number <span>(Optional)</span>
          </label>
          <div className="register-input">
            <Phone size={19} />
            <input
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              autoComplete="tel"
            />
          </div>

          <label>Password</label>
          <div className="register-input">
            <Lock size={19} />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Create a strong password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="register-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          <label>Confirm Password</label>
          <div className="register-input">
            <Lock size={19} />
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirm_password"
              placeholder="Re-enter your password"
              value={formData.confirm_password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
            <button
              type="button"
              className="register-password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirmation password"
                  : "Show confirmation password"
              }
            >
              {showConfirmPassword ? <EyeOff size={19} /> : <Eye size={19} />}
            </button>
          </div>

          {error && <div className="register-error">{error}</div>}

          <button type="submit" className="register-submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="register-login">
          <span>Already have an account?</span>
          <Link to="/login">Sign In</Link>
        </div>

        <p className="register-footer">
          © 2026 GrandStay Hotel Management System
        </p>
      </div>
    </div>
  );
}

export default Register;
