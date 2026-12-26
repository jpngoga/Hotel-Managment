import { Link } from "react-router-dom";
import { BedDouble, ArrowRight } from "lucide-react";
import "./PublicLayout.css";

function PublicFooter() {
  return (
    <footer className="grandstay-public-footer">
      <div className="grandstay-footer-content">
        <div className="grandstay-footer-brand">
          <Link to="/" className="grandstay-footer-logo">
            <BedDouble size={25} />
            <span>GrandStay</span>
          </Link>

          <p>
            Comfort, thoughtful hospitality, and welcoming spaces
            for a relaxing stay.
          </p>
        </div>

        <div className="grandstay-footer-links">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/rooms">Our Rooms</Link>
          <Link to="/about">About Us</Link>
        </div>

        <div className="grandstay-footer-links">
          <h3>Get in Touch</h3>
          <Link to="/contact">
            Leave a Message <ArrowRight size={15} />
          </Link>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Create Account</Link>
        </div>
      </div>

      <div className="grandstay-footer-bottom">
        <p>
          © {new Date().getFullYear()} GrandStay Hotel. All rights reserved.
        </p>
        <Link to="/contact">Contact GrandStay</Link>
      </div>
    </footer>
  );
}

export default PublicFooter;
