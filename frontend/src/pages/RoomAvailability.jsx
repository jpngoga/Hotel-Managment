import { useMemo, useState } from "react";
import "./RoomAvailability.css";

function RoomAvailability({
  rooms,
  bookings,
  roomsLoading,
  roomsError,
  bookingsError,
}) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const date = new Date(year, month, index + 1);
    const dateString = [
      year,
      String(month + 1).padStart(2, "0"),
      String(index + 1).padStart(2, "0"),
    ].join("-");

    return {
      number: index + 1,
      dateString,
      weekday: date.toLocaleDateString("en", {
        weekday: "short",
      }),
    };
  });

  const activeBookings = useMemo(
    () =>
      bookings.filter((booking) =>
        ["PENDING", "CONFIRMED"].includes(booking.status),
      ),
    [bookings],
  );

  const getRoomBooking = (room, day) => {
    return activeBookings.find((booking) => {
      const bookingRoom =
        typeof booking.room === "object" ? booking.room.id : booking.room;

      return (
        String(bookingRoom) === String(room.id) &&
        booking.check_in <= day.dateString &&
        booking.check_out > day.dateString
      );
    });
  };

  const changeMonth = (direction) => {
    setCurrentMonth(new Date(year, month + direction, 1));
  };

  if (roomsLoading) {
    return <div className="page-content">Loading rooms...</div>;
  }

  return (
    <div className="page-content availability-page">
      <div className="page-heading">
        <div>
          <h2>Room Availability Calendar</h2>
          <p>View room reservations and availability by date.</p>
        </div>
      </div>

      {roomsError && <p className="error-message">{roomsError}</p>}
      {bookingsError && <p className="error-message">{bookingsError}</p>}

      <div className="availability-toolbar">
        <button onClick={() => changeMonth(-1)}>Previous</button>

        <h3>
          {currentMonth.toLocaleDateString("en", {
            month: "long",
            year: "numeric",
          })}
        </h3>

        <button onClick={() => changeMonth(1)}>Next</button>
      </div>

      <div className="availability-legend">
        <span>
          <i className="legend-free" /> Available
        </span>
        <span>
          <i className="legend-pending" /> Pending
        </span>
        <span>
          <i className="legend-booked" /> Confirmed
        </span>
      </div>

      {rooms.length === 0 ? (
        <p>No rooms found.</p>
      ) : (
        <div className="availability-scroll">
          <div
            className="availability-grid"
            style={{
              gridTemplateColumns: `150px repeat(${days.length}, minmax(38px, 1fr))`,
            }}
          >
            <div className="availability-header room-header">Room</div>

            {days.map((day) => (
              <div className="availability-header" key={day.dateString}>
                <strong>{day.number}</strong>
                <small>{day.weekday}</small>
              </div>
            ))}

            {rooms.map((room) => (
              <div className="availability-room-row" key={room.id}>
                <div className="availability-room-name">
                  Room {room.room_number}
                </div>

                {days.map((day) => {
                  const booking = getRoomBooking(room, day);

                  return (
                    <div
                      key={`${room.id}-${day.dateString}`}
                      className={`availability-cell ${
                        booking
                          ? booking.status === "CONFIRMED"
                            ? "confirmed"
                            : "pending"
                          : "free"
                      }`}
                      title={
                        booking
                          ? `Booking #${booking.id} - ${booking.status}`
                          : "No active reservation"
                      }
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="availability-note">
        Check-out dates are excluded from occupied nights. This calendar
        displays pending and confirmed bookings.
      </p>
    </div>
  );
}

export default RoomAvailability;
