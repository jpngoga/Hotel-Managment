function Bookings({ bookings, bookingsError, getCustomerName, getRoomName }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>All Bookings</h2>
          <p>View and manage hotel reservations.</p>
        </div>
      </div>

      {bookingsError && <p className="error-message">{bookingsError}</p>}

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
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Bookings;
