import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BedDouble,
  Users,
  Wifi,
  CheckCircle2,
  CalendarDays,
  LoaderCircle,
} from "lucide-react";
import { apiRequest } from "../../services/api";

import roomPhoto1 from "../../assets/optimized/Bedroom2-room.jpg";
import roomPhoto2 from "../../assets/optimized/Bedroom3-room.jpg";
import roomPhoto3 from "../../assets/optimized/Bedroom4-room.jpg";
import roomPhoto4 from "../../assets/optimized/Bedroom5-room.jpg";
import roomPhoto5 from "../../assets/optimized/Bedroom6-room.jpg";
import roomPhoto6 from "../../assets/optimized/Bedroom7-room.jpg";

import "./RoomDetails.css";

const fallbackPhotos = [
  roomPhoto1,
  roomPhoto2,
  roomPhoto3,
  roomPhoto4,
  roomPhoto5,
  roomPhoto6,
];

function getStoredUser() {
  try {
    const savedUser = sessionStorage.getItem("hotel_user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}
function getRoomImage(room) {
  const image = room?.image || room?.photo || room?.image_url;

  if (image) {
    if (/^https?:\/\//i.test(image)) return image;

    const apiUrl = import.meta.env.VITE_API_URL;
    if (apiUrl) {
      try {
        return new URL(image, `${apiUrl}/`).toString();
      } catch {
        // Use the local fallback.
      }
    }
  }

  const index = Math.abs(Number(room?.id) || 0) % fallbackPhotos.length;
  return fallbackPhotos[index];
}

function getAmenities(value) {
  if (Array.isArray(value)) return value;

  if (typeof value === "string" && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Amenities may be stored as comma-separated text.
    }

    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function RoomDetails() {
  const { id } = useParams();
  const currentUser = getStoredUser();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadRoom = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await apiRequest(`/rooms/${id}/`);
        if (active) setRoom(data);
      } catch (err) {
        if (active) setError(err.message || "Unable to load room details.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadRoom();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <main className="room-details-state">
        <LoaderCircle className="rooms-spinner" size={34} />
        <p>Loading room details...</p>
      </main>
    );
  }

  if (error || !room) {
    return (
      <main className="room-details-state">
        <h2>Room details unavailable</h2>
        <p>{error || "This room could not be found."}</p>
        <Link to="/rooms" className="room-back-button">
          <ArrowLeft size={17} /> Back to Rooms
        </Link>
      </main>
    );
  }

  const amenities = getAmenities(room.amenities);
  const available = ["VACANT", "AVAILABLE"].includes(
    room.status?.toUpperCase(),
  );
  return (
    <main className="room-details-page">
      <header className="public-rooms-navbar">
        <Link to="/" className="public-rooms-brand">
          <BedDouble size={27} />
          <span>GrandStay</span>
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/rooms" className="active">
            Rooms
          </Link>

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

      <div className="room-details-container">
        <Link to="/rooms" className="room-details-back">
          <ArrowLeft size={17} />
          Back to all rooms
        </Link>

        <div className="room-details-layout">
          <section className="room-details-main">
            <div className="room-details-image">
              <img src={getRoomImage(room)} alt={`Room ${room.room_number}`} />
              <span
                className={`public-room-status ${available ? "available" : "unavailable"}`}
              >
                {room.status || "Status unavailable"}
              </span>
            </div>

            <div className="room-details-heading">
              <span>
                {room.category_name || room.room_type || "Guest Room"}
              </span>
              <h1>Room {room.room_number}</h1>
              <p>
                {room.description ||
                  "Enjoy a comfortable and relaxing stay at GrandStay Hotel."}
              </p>
            </div>

            <div className="room-details-features">
              <div>
                <Users size={22} />
                <span>Guest capacity</span>
                <strong>
                  {room.capacity}{" "}
                  {Number(room.capacity) === 1 ? "Guest" : "Guests"}
                </strong>
              </div>

              <div>
                <BedDouble size={22} />
                <span>Room type</span>
                <strong>
                  {room.room_type || room.category_name || "Guest Room"}
                </strong>
              </div>

              <div>
                <CalendarDays size={22} />
                <span>Room status</span>
                <strong>{room.status || "Not specified"}</strong>
              </div>
            </div>

            <section className="room-amenities-section">
              <h2>Room Amenities</h2>

              {amenities.length > 0 ? (
                <div className="room-amenities-grid">
                  {amenities.map((amenity, index) => (
                    <div className="room-amenity" key={`${amenity}-${index}`}>
                      <CheckCircle2 size={18} />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="room-no-amenities">
                  Contact our reception for information about room amenities.
                </p>
              )}
            </section>
          </section>

          <aside className="room-booking-card">
            <span className="room-booking-label">YOUR STAY AT GRANDSTAY</span>

            <p className="room-booking-price">
              {room.price_per_night !== null &&
              room.price_per_night !== undefined
                ? Number(room.price_per_night).toLocaleString()
                : "Price unavailable"}
            </p>
            <span className="room-booking-period">per night</span>

            <div className="room-booking-divider" />

            <div className="room-booking-summary">
              <span>Room number</span>
              <strong>{room.room_number}</strong>
            </div>

            <div className="room-booking-summary">
              <span>Maximum guests</span>
              <strong>{room.capacity}</strong>
            </div>

            <div className="room-booking-summary">
              <span>Availability</span>
              <strong>{room.status || "Not specified"}</strong>
            </div>

            {available ? (
              <Link
                to={
                  currentUser?.role === "CUSTOMER"
                    ? `/book-room/${id}`
                    : "/login"
                }
                className="room-book-now"
              >
                Book This Room <ArrowLeft size={17} />
              </Link>
            ) : (
              <button className="room-book-now disabled" disabled>
                Currently Unavailable
              </button>
            )}

            <p className="room-booking-note">
              {currentUser?.role === "CUSTOMER"
                ? "Choose your dates and guest count to book this room."
                : "Sign in to continue with your reservation."}
            </p>
          </aside>
        </div>
      </div>

      <footer className="public-rooms-footer">
        <p>
          © {new Date().getFullYear()} GrandStay Hotel. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

export default RoomDetails;
