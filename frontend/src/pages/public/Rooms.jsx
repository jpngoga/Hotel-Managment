import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { BedDouble, Users, ArrowRight, LoaderCircle } from "lucide-react";
import { apiRequest } from "../../services/api";

import roomPhoto1 from "../../assets/optimized/Bedroom2-room.jpg";
import roomPhoto2 from "../../assets/optimized/Bedroom3-room.jpg";
import roomPhoto3 from "../../assets/optimized/Bedroom4-room.jpg";
import roomPhoto4 from "../../assets/optimized/Bedroom5-room.jpg";
import roomPhoto5 from "../../assets/optimized/Bedroom6-room.jpg";
import roomPhoto6 from "../../assets/optimized/Bedroom7-room.jpg";

import "./Rooms.css";

const fallbackPhotos = [
  roomPhoto1,
  roomPhoto2,
  roomPhoto3,
  roomPhoto4,
  roomPhoto5,
  roomPhoto6,
];

function getRoomImage(room, index) {
  const image = room.image || room.photo || room.image_url;

  if (image) {
    if (/^https?:\/\//i.test(image)) return image;

    const apiUrl = import.meta.env.VITE_API_URL;
    if (apiUrl) {
      try {
        return new URL(image, `${apiUrl}/`).toString();
      } catch {
        // Use the local fallback if the image URL is invalid.
      }
    }
  }

  return fallbackPhotos[index % fallbackPhotos.length];
}

function formatPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "Price unavailable";
  }

  return Number(price).toLocaleString();
}

function getStoredUser() {
  try {
    const savedUser = sessionStorage.getItem("hotel_user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

function Rooms() {
  const currentUser = getStoredUser();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadRooms = async () => {
      try {
        const data = await apiRequest("/rooms/");
        const roomList = Array.isArray(data)
          ? data
          : data?.results || data?.rooms || [];

        if (active) setRooms(roomList);
      } catch (err) {
        if (active) setError(err.message || "Unable to load rooms.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRooms();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="public-rooms-page">
      <header className="public-rooms-navbar">
        <Link to="/" className="public-rooms-brand">
          <BedDouble size={27} />
          <span>GrandStay</span>
        </Link>

        <nav>
          <NavLink to="/" end>
            Home
          </NavLink>

          <NavLink to="/rooms">Rooms</NavLink>

          {currentUser?.role === "CUSTOMER" ? (
            <Link to="/my-account">My Account</Link>
          ) : (
            <>
              <Link to="/login">Sign In</Link>
              <Link to="/register" className="rooms-register-link">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="rooms-page-hero">
        <span>ACCOMMODATION AT GRANDSTAY</span>
        <h1>Discover Your Perfect Stay</h1>
        <p>
          Explore our thoughtfully designed rooms and find the comfort and space
          that suit your stay.
        </p>
      </section>

      <section className="public-rooms-content">
        <div className="public-rooms-heading">
          <div>
            <span>OUR ACCOMMODATION</span>
            <h2>Explore Our Rooms</h2>
          </div>
          {!loading && !error && (
            <p>
              {rooms.length} room{rooms.length !== 1 ? "s" : ""} available in
              our catalogue
            </p>
          )}
        </div>

        {loading && (
          <div className="rooms-loading">
            <LoaderCircle className="rooms-spinner" size={30} />
            <p>Discovering our rooms...</p>
          </div>
        )}

        {!loading && error && (
          <div className="rooms-message rooms-error">
            <h3>Unable to load rooms</h3>
            <p>{error}</p>
            <button onClick={() => window.location.reload()}>Try Again</button>
          </div>
        )}

        {!loading && !error && rooms.length === 0 && (
          <div className="rooms-message">
            <h3>No rooms to display yet</h3>
            <p>Please check back later for available accommodation.</p>
          </div>
        )}

        {!loading && !error && rooms.length > 0 && (
          <div className="public-rooms-grid">
            {rooms.map((room, index) => {
              const available = ["VACANT", "AVAILABLE"].includes(
                room.status?.toUpperCase(),
              );
              return (
                <article className="public-room-card" key={room.id}>
                  <Link
                    to={`/rooms/${room.id}`}
                    className="public-room-image-link"
                    aria-label={`View details for room ${room.room_number}`}
                  >
                    <div className="public-room-image">
                      <img
                        src={getRoomImage(room, index)}
                        alt={`${room.category_name || room.room_type || "Hotel"} room`}
                        loading="lazy"
                      />
                      <span
                        className={`public-room-status ${available ? "available" : "unavailable"}`}
                      >
                        {room.status || "Status unavailable"}
                      </span>
                    </div>
                  </Link>

                  <div className="public-room-card-body">
                    <span className="public-room-category">
                      {room.category_name || room.room_type || "Guest Room"}
                    </span>

                    <h3>Room {room.room_number}</h3>

                    <p className="public-room-description">
                      {room.description ||
                        "Enjoy a comfortable and relaxing stay at GrandStay Hotel."}
                    </p>

                    <div className="public-room-meta">
                      <span>
                        <Users size={17} />
                        {room.capacity}{" "}
                        {Number(room.capacity) === 1 ? "Guest" : "Guests"}
                      </span>
                      <span>
                        <BedDouble size={17} />
                        {room.room_type || "Room"}
                      </span>
                    </div>

                    <div className="public-room-card-footer">
                      <div className="public-room-price">
                        <strong>{formatPrice(room.price_per_night)}</strong>
                        <span>per night</span>
                      </div>

                      <Link
                        to={`/rooms/${room.id}`}
                        className="public-room-details-button"
                      >
                        View Details <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <footer className="public-rooms-footer">
        <p>
          © {new Date().getFullYear()} GrandStay Hotel. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

export default Rooms;
