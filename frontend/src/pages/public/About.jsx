import { Link } from "react-router-dom";
import {
  BedDouble,
  HeartHandshake,
  Utensils,
  Waves,
  Wifi,
  ArrowRight,
} from "lucide-react";

import PublicNavbar from "../../components/public/PublicNavbar";
import PublicFooter from "../../components/public/PublicFooter";

import bedroomPhoto from "../../assets/optimized/Bedroom2.jpg";
import poolPhoto from "../../assets/optimized/Pools2.jpg";
import restaurantPhoto from "../../assets/optimized/Resto1.jpg";

import "./About.css";

function About() {
  const experiences = [
    {
      title: "Comfortable Accommodation",
      description:
        "Explore thoughtfully presented rooms designed to make your stay comfortable and relaxing.",
      icon: BedDouble,
    },
    {
      title: "Relaxation",
      description:
        "Enjoy a refreshing swimming pool and spaces where you can take time to unwind.",
      icon: Waves,
    },
    {
      title: "Dining",
      description:
        "Discover the restaurant experience available at GrandStay.",
      icon: Utensils,
    },
    {
      title: "Guest Convenience",
      description:
        "Stay connected with the convenience of Wi-Fi during your visit.",
      icon: Wifi,
    },
  ];

  return (
    <div className="about-page">
      <PublicNavbar />

      <section className="about-hero">
        <div className="about-hero-content">
          <span>GET TO KNOW US</span>
          <h1>Welcome to GrandStay</h1>
          <p>
            A welcoming place to relax, enjoy comfortable accommodation,
            and make your stay memorable.
          </p>
          <Link to="/rooms" className="about-hero-button">
            Explore Our Rooms <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="about-introduction">
        <div className="about-intro-image">
          <img src={bedroomPhoto} alt="GrandStay bedroom" />
        </div>

        <div className="about-intro-content">
          <span className="about-section-label">ABOUT GRANDSTAY</span>
          <h2>Comfort and Hospitality in Every Stay</h2>
          <p>
            GrandStay brings together accommodation, dining, and relaxation
            to create a welcoming hotel experience.
          </p>
          <p>
            Whether you are planning a short visit or a longer stay, our aim
            is to make discovering, selecting, and booking your room simple
            and convenient.
          </p>
          <Link to="/contact" className="about-text-link">
            Get in touch <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="about-experiences">
        <div className="about-section-heading">
          <span className="about-section-label">WHAT WE OFFER</span>
          <h2>Discover the GrandStay Experience</h2>
          <p>
            Explore the facilities and experiences available to our guests.
          </p>
        </div>

        <div className="about-experience-grid">
          {experiences.map((experience) => {
            const Icon = experience.icon;

            return (
              <article className="about-experience-card" key={experience.title}>
                <div className="about-experience-icon">
                  <Icon size={25} />
                </div>
                <h3>{experience.title}</h3>
                <p>{experience.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="about-gallery">
        <div className="about-gallery-item">
          <img src={bedroomPhoto} alt="GrandStay accommodation" />
          <span>Accommodation</span>
        </div>
        <div className="about-gallery-item">
          <img src={poolPhoto} alt="GrandStay swimming pool" />
          <span>Relaxation</span>
        </div>
        <div className="about-gallery-item">
          <img src={restaurantPhoto} alt="GrandStay restaurant" />
          <span>Dining</span>
        </div>
      </section>

      <section className="about-contact-cta">
        <HeartHandshake size={34} />
        <h2>We Would Love to Hear From You</h2>
        <p>
          Have a question or need assistance? Send our team a message.
        </p>
        <Link to="/contact">
          Contact Us <ArrowRight size={17} />
        </Link>
      </section>

      <PublicFooter />
    </div>
  );
}

export default About;
