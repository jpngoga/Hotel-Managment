import { Link, NavLink } from "react-router-dom";
import { BedDouble } from "lucide-react";
import "./PublicLayout.css";

function getStoredUser() {
  try {
    const savedUser = sessionStorage.getItem("hotel_user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

function PublicNavbar() {
  const currentUser = getStoredUser();

  return (
    <header className="grandstay-public-navbar">
      <Link to="/" className="grandstay-public-brand">
        <BedDouble size={28} />
        <span>GrandStay</span>
      </Link>

      <nav className="grandstay-public-nav">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/rooms">Rooms</NavLink>
        <NavLink to="/about">About Us</NavLink>
        <NavLink to="/contact">Contact Us</NavLink>

        {currentUser?.role === "CUSTOMER" ? (
          <Link to="/my-account">My Account</Link>
        ) : (
          <>
            <Link to="/login">Sign In</Link>
            <Link to="/register" className="grandstay-register-link">
              Register
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default PublicNavbar;
