import { useState } from "react";
import { apiRequest } from "../services/api";

import "./Bookings.css";

function Bookings({
  bookings,
  bookingsError,
  getCustomerName,
  getRoomName,
  rooms = [],
  customers = [],
  customersLoading = false,
  customersError = "",
  isStaff = false,
  fetchBookings,
}) {
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [newRoomId, setNewRoomId] = useState("");
  const [reason, setReason] = useState("");
  const [transferring, setTransferring] = useState(false);
  const [transferMessage, setTransferMessage] = useState("");
  const [transferError, setTransferError] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedRoom, setSelectedRoom] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [numberOfGuests, setNumberOfGuests] = useState(1);
  const [creatingBooking, setCreatingBooking] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [editingBooking, setEditingBooking] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");
  const [editMessage, setEditMessage] = useState("");

  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [cancellationReason, setCancellationReason] = useState("");
  const [bookingToConfirm, setBookingToConfirm] = useState(null);
  const [lifecycleLoading, setLifecycleLoading] = useState(false);
  const [lifecycleBookingId, setLifecycleBookingId] = useState(null);
  const [lifecycleError, setLifecycleError] = useState("");
  const [lifecycleMessage, setLifecycleMessage] = useState("");
  const [bookingSearch, setBookingSearch] = useState("");
  const [bookingStatusFilter, setBookingStatusFilter] = useState("ALL");

  const handleCreateBooking = async (event) => {
    event.preventDefault();

    setBookingError("");
    setBookingMessage("");

    if (!selectedCustomer || !selectedRoom || !checkIn || !checkOut) {
      setBookingError("Please complete all required fields.");
      return;
    }

    if (checkOut <= checkIn) {
      setBookingError("Check-out must be after check-in.");
      return;
    }

    const room = rooms.find((item) => item.id === Number(selectedRoom));

    if (!room) {
      setBookingError("Selected room could not be found.");
      return;
    }

    if (
      !Number.isInteger(Number(numberOfGuests)) ||
      Number(numberOfGuests) < 1
    ) {
      setBookingError("Please enter a valid number of guests.");
      return;
    }

    if (Number(numberOfGuests) > Number(room.capacity)) {
      setBookingError(
        `This room can accommodate a maximum of ${room.capacity} guests.`,
      );
      return;
    }

    setCreatingBooking(true);

    try {
      await apiRequest("/bookings/", {
        method: "POST",
        body: JSON.stringify({
          customer: Number(selectedCustomer),
          room: Number(selectedRoom),
          check_in: checkIn,
          check_out: checkOut,
          number_of_guests: Number(numberOfGuests),
        }),
      });

      setBookingMessage("Booking created successfully.");

      setSelectedCustomer("");
      setSelectedRoom("");
      setCheckIn("");
      setCheckOut("");
      setNumberOfGuests(1);
      setShowBookingForm(false);

      await fetchBookings();
    } catch (error) {
      setBookingError(error.message);
    } finally {
      setCreatingBooking(false);
    }
  };

  const openEditForm = (booking) => {
    setEditingBooking({
      ...booking,
      room:
        typeof booking.room === "object"
          ? String(booking.room.id)
          : String(booking.room),
      check_in: booking.check_in,
      check_out: booking.check_out,
      number_of_guests: booking.number_of_guests,
    });

    setEditError("");
    setEditMessage("");
  };

  const handleEditBooking = async (event) => {
    event.preventDefault();

    if (!editingBooking) return;

    setEditError("");
    setEditMessage("");

    if (
      !editingBooking.room ||
      !editingBooking.check_in ||
      !editingBooking.check_out
    ) {
      setEditError("Please complete all required fields.");
      return;
    }

    if (editingBooking.check_out <= editingBooking.check_in) {
      setEditError("Check-out must be after check-in.");
      return;
    }

    const room = rooms.find((item) => item.id === Number(editingBooking.room));

    if (!room) {
      setEditError("Selected room could not be found.");
      return;
    }

    if (
      !Number.isInteger(Number(editingBooking.number_of_guests)) ||
      Number(editingBooking.number_of_guests) < 1
    ) {
      setEditError("Please enter a valid number of guests.");
      return;
    }

    if (Number(editingBooking.number_of_guests) > Number(room.capacity)) {
      setEditError(
        `This room can accommodate a maximum of ${room.capacity} guests.`,
      );
      return;
    }

    setSavingEdit(true);

    try {
      await apiRequest(`/bookings/${editingBooking.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          room: Number(editingBooking.room),
          check_in: editingBooking.check_in,
          check_out: editingBooking.check_out,
          number_of_guests: Number(editingBooking.number_of_guests),
        }),
      });

      setEditMessage("Booking updated successfully.");
      setEditingBooking(null);

      if (fetchBookings) {
        await fetchBookings();
      }
    } catch (error) {
      setEditError(error.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCancelBooking = (booking) => {
    setBookingToConfirm(booking);
    setCancelError("");
  };

  const confirmCancelBooking = async () => {
    if (!bookingToConfirm) return;

    if (!cancellationReason.trim()) {
      setCancelError("Please provide a cancellation reason.");
      return;
    }

    const booking = bookingToConfirm;

    setCancellingBooking(booking.id);
    setCancelling(true);
    setCancelError("");

    try {
      await apiRequest(`/bookings/${booking.id}/cancel/`, {
        method: "POST",
        body: JSON.stringify({
          reason: cancellationReason.trim(),
        }),
      });

      setBookingToConfirm(null);
      setCancellationReason("");

      if (fetchBookings) {
        await fetchBookings();
      }
    } catch (error) {
      setCancelError(error.message);
    } finally {
      setCancelling(false);
      setCancellingBooking(null);
    }
  };

  const handleLifecycleAction = async (booking, action) => {
    setLifecycleError("");
    setLifecycleMessage("");

    setLifecycleLoading(true);
    setLifecycleBookingId(booking.id);

    const actionLabel = action === "check-in" ? "Check In" : "Check Out";

    try {
      const result = await apiRequest(`/bookings/${booking.id}/${action}/`, {
        method: "POST",
      });

      setLifecycleMessage(
        result.message || `${actionLabel} completed successfully.`,
      );

      if (fetchBookings) {
        await fetchBookings();
      }
    } catch (error) {
      setLifecycleError(error.message);
    } finally {
      setLifecycleLoading(false);
      setLifecycleBookingId(null);
    }
  };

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

  const totalBookings = bookings.length;

  const filteredBookings = bookings.filter((booking) => {
    const search = bookingSearch.toLowerCase();

    const matchesSearch =
      String(booking.id).includes(search) ||
      getCustomerName(booking).toLowerCase().includes(search) ||
      getRoomName(booking).toLowerCase().includes(search);

    const matchesStatus =
      bookingStatusFilter === "ALL" || booking.status === bookingStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "PENDING",
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "CONFIRMED",
  ).length;

  const checkedInBookings = bookings.filter(
    (booking) => booking.status === "CHECKED_IN",
  ).length;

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
      <div className="booking-summary-grid">
        <div className="booking-summary-card">
          <span>Total Bookings</span>
          <h3>{totalBookings}</h3>
        </div>

        <div className="booking-summary-card">
          <span>Pending</span>
          <h3>{pendingBookings}</h3>
        </div>

        <div className="booking-summary-card">
          <span>Confirmed</span>
          <h3>{confirmedBookings}</h3>
        </div>

        <div className="booking-summary-card">
          <span>Checked In</span>
          <h3>{checkedInBookings}</h3>
        </div>
      </div>
      {isStaff && (
        <button
          type="button"
          className="booking-create-button"
          onClick={() => {
            setShowBookingForm((previous) => !previous);
            setBookingError("");
            setBookingMessage("");
          }}
        >
          {showBookingForm ? "Close Booking Form" : "Create Booking"}
        </button>
      )}

      {bookingMessage && <p className="success-message">{bookingMessage}</p>}

      {bookingError && <p className="error-message">{bookingError}</p>}

      {lifecycleMessage && (
        <p className="success-message">{lifecycleMessage}</p>
      )}

      {lifecycleError && <p className="error-message">{lifecycleError}</p>}

      {customersError && <p className="error-message">{customersError}</p>}

      {bookingsError && <p className="error-message">{bookingsError}</p>}

      {isStaff && showBookingForm && (
        <form className="transfer-form" onSubmit={handleCreateBooking}>
          <h3>Create New Booking</h3>

          <label htmlFor="booking-customer">Customer</label>
          <select
            id="booking-customer"
            value={selectedCustomer}
            onChange={(event) => setSelectedCustomer(event.target.value)}
            required
            disabled={customersLoading || creatingBooking}
          >
            <option value="">
              {customersLoading ? "Loading customers..." : "Select customer"}
            </option>

            {customers.map((customer) => (
              <option
                key={customer.id}
                value={customer.user}
                disabled={!customer.user}
              >
                {customer.username} — {customer.email}
              </option>
            ))}
          </select>

          <label htmlFor="booking-room">Room</label>
          <select
            id="booking-room"
            value={selectedRoom}
            onChange={(event) => setSelectedRoom(event.target.value)}
            required
            disabled={creatingBooking}
          >
            <option value="">Select room</option>

            {rooms
              .filter((room) =>
                ["VACANT", "AVAILABLE"].includes(
                  String(room.status || "").toUpperCase(),
                ),
              )
              .map((room) => (
                <option key={room.id} value={room.id}>
                  Room {room.room_number} — Capacity: {room.capacity}
                </option>
              ))}
          </select>

          <label htmlFor="booking-check-in">Check-in Date</label>
          <input
            id="booking-check-in"
            type="date"
            value={checkIn}
            onChange={(event) => setCheckIn(event.target.value)}
            required
            disabled={creatingBooking}
          />

          <label htmlFor="booking-check-out">Check-out Date</label>
          <input
            id="booking-check-out"
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(event) => setCheckOut(event.target.value)}
            required
            disabled={creatingBooking}
          />

          <label htmlFor="booking-guests">Number of Guests</label>
          <input
            id="booking-guests"
            type="number"
            min="1"
            value={numberOfGuests}
            onChange={(event) => setNumberOfGuests(event.target.value)}
            required
            disabled={creatingBooking}
          />

          {rooms.length === 0 && (
            <p>No rooms have been loaded. Please try again.</p>
          )}

          {customers.length === 0 && !customersLoading && (
            <p>No customers are available for booking.</p>
          )}

          <button type="submit" disabled={creatingBooking || customersLoading}>
            {creatingBooking ? "Creating Booking..." : "Confirm Booking"}
          </button>

          <button
            type="button"
            onClick={() => setShowBookingForm(false)}
            disabled={creatingBooking}
          >
            Cancel
          </button>
        </form>
      )}

      {editMessage && <p className="success-message">{editMessage}</p>}

      {editError && <p className="error-message">{editError}</p>}

      {cancelError && <p className="error-message">{cancelError}</p>}

      {editingBooking && (
        <form className="booking-form" onSubmit={handleEditBooking}>
          <h3>Edit Booking #{editingBooking.id}</h3>

          <div className="booking-form-grid">
            <div className="booking-field">
              <label htmlFor="edit-room">Room</label>
              <select
                id="edit-room"
                value={editingBooking.room}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    room: event.target.value,
                  })
                }
                required
              >
                <option value="">Select room</option>
                {rooms
                  .filter(
                    (room) =>
                      ["VACANT", "AVAILABLE"].includes(
                        String(room.status || "").toUpperCase(),
                      ) || Number(room.id) === Number(editingBooking.room),
                  )
                  .map((room) => (
                    <option key={room.id} value={room.id}>
                      Room {room.room_number} — Capacity: {room.capacity}
                    </option>
                  ))}
              </select>
            </div>

            <div className="booking-field">
              <label htmlFor="edit-check-in">Check-in Date</label>
              <input
                id="edit-check-in"
                type="date"
                value={editingBooking.check_in}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    check_in: event.target.value,
                  })
                }
                required
              />
            </div>

            <div className="booking-field">
              <label htmlFor="edit-check-out">Check-out Date</label>
              <input
                id="edit-check-out"
                type="date"
                min={editingBooking.check_in}
                value={editingBooking.check_out}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    check_out: event.target.value,
                  })
                }
                required
              />
            </div>

            <div className="booking-field">
              <label htmlFor="edit-guests">Number of Guests</label>
              <input
                id="edit-guests"
                type="number"
                min="1"
                value={editingBooking.number_of_guests}
                onChange={(event) =>
                  setEditingBooking({
                    ...editingBooking,
                    number_of_guests: event.target.value,
                  })
                }
                required
              />
            </div>
          </div>

          {editError && <p className="error-message">{editError}</p>}

          <div className="booking-form-actions">
            <button
              type="submit"
              className="booking-submit-button"
              disabled={savingEdit}
            >
              {savingEdit ? "Saving Changes..." : "Save Changes"}
            </button>

            <button
              type="button"
              className="booking-cancel-button"
              onClick={() => setEditingBooking(null)}
              disabled={savingEdit}
            >
              Close
            </button>
          </div>
        </form>
      )}

      {transferMessage && <p className="success-message">{transferMessage}</p>}

      {transferError && <p className="error-message">{transferError}</p>}

      <div className="booking-filters">
        <input
          type="text"
          placeholder="Search booking ID, customer or room..."
          value={bookingSearch}
          onChange={(event) => setBookingSearch(event.target.value)}
        />

        <select
          value={bookingStatusFilter}
          onChange={(event) => setBookingStatusFilter(event.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CHECKED_IN">Checked In</option>
          <option value="CHECKED_OUT">Checked Out</option>
          <option value="CANCELLED">Cancelled</option>
        </select>

        <button
          type="button"
          onClick={() => {
            setBookingSearch("");
            setBookingStatusFilter("ALL");
          }}
        >
          Clear Filters
        </button>
      </div>
      {filteredBookings.length === 0 ? (
        <p>
          {bookings.length === 0
            ? "No bookings found."
            : "No bookings match your search or filters."}
        </p>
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
              {filteredBookings.map((booking) => (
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

                  <td>
                    <span
                      className={`booking-status-badge ${booking.status?.toLowerCase()}`}
                    >
                      {booking.status?.replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>
                    {isStaff &&
                      ["PENDING", "CONFIRMED"].includes(booking.status) && (
                        <>
                          <button
                            type="button"
                            className="booking-action-button"
                            onClick={() => openEditForm(booking)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="booking-action-button"
                            onClick={() => handleCancelBooking(booking)}
                            disabled={
                              cancelling && cancellingBooking === booking.id
                            }
                          >
                            {cancelling && cancellingBooking === booking.id
                              ? "Cancelling..."
                              : "Cancel Booking"}
                          </button>
                        </>
                      )}

                    {isStaff && booking.status === "CONFIRMED" && (
                      <button
                        type="button"
                        className="booking-action-button"
                        onClick={() =>
                          handleLifecycleAction(booking, "check-in")
                        }
                        disabled={
                          lifecycleLoading && lifecycleBookingId === booking.id
                        }
                      >
                        {lifecycleLoading && lifecycleBookingId === booking.id
                          ? "Checking In..."
                          : "Check In"}
                      </button>
                    )}

                    {isStaff && booking.status === "CHECKED_IN" && (
                      <button
                        type="button"
                        className="booking-action-button"
                        onClick={() =>
                          handleLifecycleAction(booking, "check-out")
                        }
                        disabled={
                          lifecycleLoading && lifecycleBookingId === booking.id
                        }
                      >
                        {lifecycleLoading && lifecycleBookingId === booking.id
                          ? "Checking Out..."
                          : "Check Out"}
                      </button>
                    )}

                    {isStaff && canTransfer(booking) && (
                      <button
                        type="button"
                        className="booking-action-button"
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

      {bookingToConfirm && (
        <div className="booking-modal-overlay">
          <div
            className="booking-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-booking-title"
          >
            <div className="booking-modal-icon">!</div>

            <h3 id="cancel-booking-title">Cancel Booking?</h3>

            <p>
              Are you sure you want to cancel booking #
              <strong>{bookingToConfirm.id}</strong>?
            </p>

            <p className="booking-modal-note">
              This booking will be marked as cancelled. Its record will remain
              in the system.
            </p>
            <div className="booking-cancellation-reason">
              <label htmlFor="cancellation-reason">
                Reason for cancellation
              </label>

              <textarea
                id="cancellation-reason"
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
                placeholder="Enter the reason for cancelling this booking..."
                rows={3}
                required
              />
            </div>

            {cancelError && <p className="error-message">{cancelError}</p>}

            <div className="booking-modal-actions">
              <button
                type="button"
                className="booking-modal-keep"
                onClick={() => {
                  setBookingToConfirm(null);
                  setCancellationReason("");
                  setCancelError("");
                }}
                disabled={cancelling}
              >
                Keep Booking
              </button>

              <button
                type="button"
                className="booking-modal-confirm"
                onClick={confirmCancelBooking}
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bookings;
