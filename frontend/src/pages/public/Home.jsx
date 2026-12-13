import { Link } from "react-router-dom";
import bedroomPhoto from "../../assets/optimized/Bedroom2.jpg";
import poolPhoto from "../../assets/optimized/Pools2.jpg";
import restaurantPhoto from "../../assets/optimized/Resto1.jpg";

import {
  BedDouble,
  Wifi,
  Coffee,
  Waves,
  Utensils,
  ArrowRight,
} from "lucide-react";

import "./Home.css";

function Home() {
  const amenities = [
    { name: "Free Wi-Fi", icon: Wifi },
    { name: "Swimming Pool", icon: Waves },
    { name: "Restaurant", icon: Utensils },
    { name: "Breakfast", icon: Coffee },
  ];
  const featuredExperiences = [
    {
      title: "Elegant Bedrooms",
      description:
        "Relax in beautifully designed rooms created for comfort and peaceful stays.",
      image: bedroomPhoto,
      label: "ACCOMMODATION",
    },
    {
      title: "Refreshing Pool",
      description:
        "Unwind and enjoy a relaxing experience by our swimming pool.",
      image: poolPhoto,
      label: "RELAXATION",
    },
    {
      title: "Fine Dining",
      description: "Enjoy memorable dining experiences in an elegant setting.",
      image: restaurantPhoto,
      label: "DINING",
    },
  ];
  return (
    <div className="home-page">
      <header className="public-navbar">
        <Link to="/" className="public-brand">
          <BedDouble size={28} />
          <span>GrandStay</span>
        </Link>

        <nav className="public-nav-links">
          <Link to="/">Home</Link>
          <Link to="/rooms">Rooms</Link>
          <Link to="/login">Sign In</Link>
          <Link to="/register" className="nav-register">
            Register
          </Link>
        </nav>
      </header>

      <section className="home-hero">
        <div className="hero-overlay">
          <div className="hero-content">
            <span className="hero-tag">WELCOME TO GRANDSTAY</span>

            <h1>
              Experience Comfort.
              <br />
              Discover Luxury.
            </h1>

            <p>
              Enjoy exceptional hospitality, elegant rooms, and unforgettable
              moments at GrandStay Hotel.
            </p>

            <div className="hero-buttons">
              <Link to="/rooms" className="primary-button">
                Explore Rooms <ArrowRight size={18} />
              </Link>

              <Link to="/login" className="secondary-button">
                Book Your Stay
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-intro">
        <span className="section-label">YOUR HOME AWAY FROM HOME</span>

        <h2>Welcome to GrandStay Hotel</h2>

        <p>
          Whether you're traveling for business or leisure, we provide a
          relaxing atmosphere, premium service, and comfortable accommodation
          for every guest.
        </p>
      </section>
      <section className="home-experiences">
        <div className="section-heading">
          <span className="section-label">DISCOVER GRANDSTAY</span>
          <h2>Experience More Than a Stay</h2>
          <p>
            Discover the comfort, relaxation, and memorable experiences waiting
            for you at GrandStay Hotel.
          </p>
        </div>

        <div className="experiences-grid">
          {featuredExperiences.map((experience) => (
            <Link
              to="/rooms"
              className="experience-card"
              key={experience.title}
            >
              <div className="experience-image">
                <img src={experience.image} alt={experience.title} />
                <span className="experience-label">{experience.label}</span>
              </div>

              <div className="experience-content">
                <h3>{experience.title}</h3>
                <p>{experience.description}</p>
                <span className="experience-link">
                  Explore More <ArrowRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="home-amenities">
        <div className="section-heading">
          <span className="section-label">HOTEL AMENITIES</span>
          <h2>Everything You Need</h2>
        </div>

        <div className="amenities-grid">
          {amenities.map((amenity) => {
            const Icon = amenity.icon;

            return (
              <div className="amenity-card" key={amenity.name}>
                <Icon size={30} />
                <h3>{amenity.name}</h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className="home-cta">
        <h2>Ready for Your Next Stay?</h2>

        <p>
          Discover our rooms and find the perfect accommodation for your visit.
        </p>

        <Link to="/rooms" className="primary-button">
          View Our Rooms <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="public-footer">
        <p>© 2026 GrandStay Hotel. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default Home;
