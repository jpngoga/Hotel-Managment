import { useState } from "react";
import { apiRequest } from "../services/api";

function Bookings({
  bookings,
  bookingsError,
  getCustomerName,
  getRoomName,
  rooms = [],
  fetchBookings,
}) {
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [newRoomId, setNewRoomId] = useState("");
  const [reason, setReason] = useState("");
  const [transferring, setTransferring] = useState(false);
  const [transferMessage, setTransferMessage] = useState("");
  const [transferError, setTransferError] = useState("");

  const openTransferForm = (booking) => {
    setSelectedBooking(booking);
    setNewRoomId("");
    setReason("");
    setTransferMessage("");
    setTransferError("");
  };

  const handleTransfer = async (event) => {
    event.preventDefault();

    if (!newRoomId) {
      setTransferError("Please select a destination room.");
      return;
    }

    setTransferring(true);
    setTransferError("");
    setTransferMessage("");

    try {
      const result = await apiRequest(
        `/bookings/${selectedBooking.id}/transfer/`,
        {
          method: "POST",
          body: JSON.stringify({
            new_room_id: Number(newRoomId),
            reason: reason.trim(),
          }),
        },
      );

      setTransferMessage(
        `${result.message} Room ${result.from_room} → ${result.to_room}.`,
      );

      setSelectedBooking(null);
      setNewRoomId("");
      setReason("");

      if (fetchBookings) {
        await fetchBookings();
      }
    } catch (error) {
      setTransferError(error.message);
    } finally {
      setTransferring(false);
    }
  };

  const canTransfer = (booking) =>
    ["PENDING", "CONFIRMED"].includes(booking.status);

  const currentRoomId =
    typeof selectedBooking?.room === "object"
      ? selectedBooking.room?.id
      : selectedBooking?.room;

  const availableRooms = rooms.filter((room) => {
    const status = String(room.status || "").toUpperCase();
    const roomId = Number(room.id);

    return (
      ["VACANT", "AVAILABLE"].includes(status) &&
      roomId !== Number(currentRoomId)
    );
  });

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>All Bookings</h2>
          <p>View and manage hotel reservations.</p>
        </div>
      </div>

      {bookingsError && <p className="error-message">{bookingsError}</p>}

      {transferMessage && <p className="success-message">{transferMessage}</p>}

      {transferError && <p className="error-message">{transferError}</p>}

      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Room</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Guests</th>
                <th>Total Price</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Payment Status</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((booking) => (
                <tr key={booking.id}>
                  <td>#{booking.id}</td>
                  <td>{getCustomerName(booking)}</td>
                  <td>{getRoomName(booking)}</td>
                  <td>{booking.check_in}</td>
                  <td>{booking.check_out}</td>
                  <td>{booking.number_of_guests}</td>
                  <td>RWF {Number(booking.total_price).toLocaleString()}</td>
                  <td>
                    RWF {Number(booking.amount_paid || 0).toLocaleString()}
                  </td>
                  <td>
                    RWF{" "}
                    {Number(booking.outstanding_balance || 0).toLocaleString()}
                  </td>
                  <td>
                    <span
                      className={`payment-status ${booking.payment_status?.toLowerCase()}`}
                    >
                      {booking.payment_status?.replaceAll("_", " ") || "UNPAID"}
                    </span>
                  </td>
                  <td>{booking.status}</td>
                  <td>
                    {canTransfer(booking) && (
                      <button
                        type="button"
                        onClick={() => openTransferForm(booking)}
                      >
                        Transfer Room
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedBooking && (
        <form className="transfer-form" onSubmit={handleTransfer}>
          {" "}
          <h3>Transfer Booking #{selectedBooking.id}</h3>
          <p>Current room: {getRoomName(selectedBooking)}</p>
          <label htmlFor="transfer-room">Destination Room</label>
          <select
            id="transfer-room"
            value={newRoomId}
            onChange={(event) => setNewRoomId(event.target.value)}
            required
          >
            <option value="">Select a vacant room</option>
            {availableRooms.map((room) => (
              <option key={room.id} value={room.id}>
                Room {room.room_number} — {room.category_name || room.room_type}{" "}
                (Capacity: {room.capacity})
              </option>
            ))}
          </select>
          {availableRooms.length === 0 && (
            <p>No vacant destination rooms are currently available.</p>
          )}
          <label htmlFor="transfer-reason">Reason for Transfer</label>
          <textarea
            id="transfer-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Enter the reason for changing rooms..."
          />
          {transferError && <p className="error-message">{transferError}</p>}
          <button type="submit" disabled={transferring || !newRoomId}>
            {transferring ? "Transferring..." : "Confirm Transfer"}
          </button>
          <button
            type="button"
            onClick={() => setSelectedBooking(null)}
            disabled={transferring}
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

export default Bookings;
