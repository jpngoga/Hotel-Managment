import { Link, NavLink } from "react-router-dom";
import bedroomPhoto from "../../assets/optimized/Bedroom2.jpg";
import poolPhoto from "../../assets/optimized/Pools2.jpg";
import restaurantPhoto from "../../assets/optimized/Resto1.jpg";
import roomPhoto2 from "../../assets/optimized/Bedroom2-room.jpg";
import roomPhoto3 from "../../assets/optimized/Bedroom3-room.jpg";
import roomPhoto4 from "../../assets/optimized/Bedroom4-room.jpg";
import roomPhoto5 from "../../assets/optimized/Bedroom5-room.jpg";
import roomPhoto6 from "../../assets/optimized/Bedroom6-room.jpg";
import roomPhoto7 from "../../assets/optimized/Bedroom7-room.jpg";

import {
  BedDouble,
  Wifi,
  Coffee,
  Waves,
  Utensils,
  ArrowRight,
} from "lucide-react";

import "./Home.css";

function getStoredUser() {
  try {
    const savedUser = sessionStorage.getItem("hotel_user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

function Home() {
  const currentUser = getStoredUser();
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
  const roomGallery = [
    { title: "Room Collection 01", image: roomPhoto2 },
    { title: "Room Collection 02", image: roomPhoto3 },
    { title: "Room Collection 03", image: roomPhoto4 },
    { title: "Room Collection 04", image: roomPhoto5 },
    { title: "Room Collection 05", image: roomPhoto6 },
    { title: "Room Collection 06", image: roomPhoto7 },
  ];
  return (
    <div className="home-page">
      <header className="public-navbar">
        <Link to="/" className="public-brand">
          <BedDouble size={28} />
          <span>GrandStay</span>
        </Link>

        <nav className="public-nav-links">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/rooms">Rooms</NavLink>

          {currentUser?.role === "CUSTOMER" ? (
            <Link to="/my-account">My Account</Link>
          ) : (
            <>
              <Link to="/login">Sign In</Link>
              <Link to="/register" className="nav-register">
                Register
              </Link>
            </>
          )}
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

      {/* Featured Room Gallery */}
      <section className="home-room-gallery">
        <div className="section-heading">
          <span className="section-label">OUR ACCOMMODATION</span>
          <h2>Discover Our Elegant Rooms</h2>
          <p>
            Explore our thoughtfully designed rooms, where comfort,
            sophistication, and relaxation come together.
          </p>
        </div>

        <div className="room-gallery-grid">
          {roomGallery.map((room) => (
            <Link to="/rooms" className="room-gallery-card" key={room.title}>
              <div className="room-gallery-image">
                <img src={room.image} alt={room.title} loading="lazy" />
                <div className="room-gallery-overlay">
                  <span>Explore Room</span>
                  <ArrowRight size={18} />
                </div>
              </div>

              <div className="room-gallery-content">
                <h3>{room.title}</h3>
                <span>Discover GrandStay Comfort</span>
              </div>
            </Link>
          ))}
        </div>

        <div className="room-gallery-action">
          <Link to="/rooms" className="primary-button">
            Explore All Rooms <ArrowRight size={18} />
          </Link>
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
