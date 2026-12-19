import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BedDouble, CalendarDays, LoaderCircle } from "lucide-react";
import { apiRequest } from "../../services/api";
import "./BookRoom.css";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function BookRoom() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    check_in: "",
    check_out: "",
    number_of_guests: "1",
  });

  useEffect(() => {
    let active = true;

    async function loadRoom() {
      try {
        const data = await apiRequest(`/rooms/${id}/`);
        if (active) setRoom(data);
      } catch (err) {
        if (active) setError(err.message || "Unable to load room details.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadRoom();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = (event) => {
    setForm((previous) => ({
      ...previous,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (
      !room ||
      !["VACANT", "AVAILABLE"].includes(room.status?.toUpperCase())
    ) {
      setError("This room is not currently available for online booking.");
      return;
    }

    if (!form.check_in || !form.check_out) {
      setError("Please select both check-in and check-out dates.");
      return;
    }

    if (form.check_in < getToday()) {
      setError("Check-in date cannot be in the past.");
      return;
    }

    if (form.check_out <= form.check_in) {
      setError("Check-out must be after check-in.");
      return;
    }

    const guests = Number(form.number_of_guests);

    if (
      !Number.isInteger(guests) ||
      guests < 1 ||
      guests > Number(room.capacity)
    ) {
      setError(`Guest count must be between 1 and ${room.capacity}.`);
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/bookings/", {
        method: "POST",
        body: JSON.stringify({
          room: Number(room.id),
          check_in: form.check_in,
          check_out: form.check_out,
          number_of_guests: guests,
        }),
      });

      setSuccess("Your booking request was submitted successfully.");
      navigate("/my-account");
    } catch (err) {
      setError(err.message || "Unable to create your booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="book-room-state">
        <LoaderCircle size={32} className="book-room-spinner" />
        <p>Loading room information...</p>
      </main>
    );
  }

  if (!room) {
    return (
      <main className="book-room-state">
        <h2>Room unavailable</h2>
        <p>{error || "We could not find this room."}</p>
        <Link to="/rooms">Back to rooms</Link>
      </main>
    );
  }

  const available = ["VACANT", "AVAILABLE"].includes(
    room.status?.toUpperCase(),
  );
  return (
    <main className="book-room-page">
      <header className="book-room-navbar">
        <Link to="/" className="book-room-brand">
          <BedDouble size={27} />
          <span>GrandStay</span>
        </Link>
        <nav>
          <Link to="/rooms">Rooms</Link>
          <Link to="/my-account">My Account</Link>
        </nav>
      </header>

      <div className="book-room-container">
        <Link to={`/rooms/${id}`} className="book-room-back">
          <ArrowLeft size={17} />
          Back to room details
        </Link>

        <section className="book-room-card">
          <span className="book-room-eyebrow">GRANDSTAY RESERVATIONS</span>
          <h1>Book Your Stay</h1>
          <p className="book-room-intro">
            Choose your dates and guest count to request your reservation.
          </p>

          <div className="book-room-summary">
            <div>
              <span>Selected room</span>
              <strong>Room {room.room_number}</strong>
            </div>
            <div>
              <span>Room type</span>
              <strong>
                {room.category_name || room.room_type || "Guest Room"}
              </strong>
            </div>
            <div>
              <span>Price per night</span>
              <strong>
                {room.price_per_night != null
                  ? Number(room.price_per_night).toLocaleString()
                  : "Price unavailable"}
              </strong>
            </div>
            <div>
              <span>Maximum guests</span>
              <strong>{room.capacity}</strong>
            </div>
          </div>

          {!available && (
            <p className="book-room-error">
              This room is currently unavailable for booking.
            </p>
          )}

          {error && <p className="book-room-error">{error}</p>}

          {success && <p className="book-room-success">{success}</p>}

          <form onSubmit={handleSubmit} className="book-room-form">
            <label>
              Check-in date
              <input
                type="date"
                name="check_in"
                min={getToday()}
                value={form.check_in}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Check-out date
              <input
                type="date"
                name="check_out"
                min={form.check_in || getToday()}
                value={form.check_out}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Number of guests
              <input
                type="number"
                name="number_of_guests"
                min="1"
                max={room.capacity}
                value={form.number_of_guests}
                onChange={handleChange}
                required
              />
            </label>

            <button
              type="submit"
              disabled={!available || submitting}
              className="book-room-submit"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={18} className="book-room-spinner" />
                  Submitting...
                </>
              ) : (
                <>
                  <CalendarDays size={18} />
                  Confirm Booking Request
                </>
              )}
            </button>
          </form>

          <p className="book-room-note">
            Your reservation will be submitted as a pending booking request. The
            final price is calculated by GrandStay.
          </p>
        </section>
      </div>
    </main>
  );
}

export default BookRoom;
