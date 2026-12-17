import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api";
import "./CustomerDashboard.css";
import { BedDouble, LogOut } from "lucide-react";

function getList(data) {
  if (Array.isArray(data)) return data;
  return data?.results || [];
}

function CustomerDashboard() {
  const [profile, setProfile] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("profile");
  const navigate = useNavigate();

  const handleLogout = () => {
    sessionStorage.removeItem("hotel_token");
    sessionStorage.removeItem("hotel_user");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");

        const [profileData, bookingData, paymentData] = await Promise.all([
          apiRequest("/customers/me/"),
          apiRequest("/bookings/my-bookings/"),
          apiRequest("/payments/my-payments/"),
        ]);

        setProfile(profileData);
        setBookings(getList(bookingData));
        setPayments(getList(paymentData));
      } catch (err) {
        setError(err.message || "Unable to load your account.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return <main className="customer-dashboard">Loading your account...</main>;
  }

  if (error) {
    return (
      <main className="customer-dashboard">
        <h2>Unable to load your dashboard</h2>
        <p>{error}</p>
      </main>
    );
  }

  return (
    <main className="customer-dashboard">
      <header className="public-navbar customer-navbar">
        <Link to="/" className="public-brand">
          <BedDouble size={28} />
          <span>GrandStay</span>
        </Link>

        <nav className="public-nav-links">
          <Link to="/">Home</Link>
          <Link to="/rooms">Rooms</Link>
          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            My Account
          </button>

          <button
            className={activeTab === "bookings" ? "active" : ""}
            onClick={() => setActiveTab("bookings")}
          >
            My Bookings
          </button>

          <button
            className={activeTab === "payments" ? "active" : ""}
            onClick={() => setActiveTab("payments")}
          >
            Payments
          </button>
          <button onClick={handleLogout} className="customer-nav-logout">
            <LogOut size={16} />
            Logout
          </button>
        </nav>
      </header>

      <div className="customer-welcome">
        <span className="customer-role">CUSTOMER PORTAL</span>
        <h1>Welcome, {profile?.username || "Customer"}</h1>
        <p>Manage your bookings and stay information.</p>
      </div>
      {activeTab === "profile" && (
        <section className="customer-summary">
          <article className="customer-summary-card">
            <h3>Total Bookings</h3>
            <p>{bookings.length}</p>
          </article>

          <article className="customer-summary-card">
            <h3>Total Payments</h3>
            <p>{payments.length}</p>
          </article>

          <article className="customer-summary-card">
            <h3>Upcoming Stays</h3>
            <p>
              {
                bookings.filter(
                  (booking) =>
                    booking.status === "CONFIRMED" &&
                    new Date(booking.check_in) >= new Date(),
                ).length
              }
            </p>
          </article>
        </section>
      )}

      {activeTab === "profile" && (
        <section className="customer-section" id="my-profile">
          {" "}
          <h2>My Profile</h2>
          <p>
            <strong>Username:</strong> {profile?.username}
          </p>
          <p>
            <strong>Email:</strong> {profile?.email}
          </p>
          <p>
            <strong>Phone:</strong> {profile?.phone || "Not provided"}
          </p>
          <p>
            <strong>Address:</strong> {profile?.address || "Not provided"}
          </p>
        </section>
      )}

      {activeTab === "bookings" && (
        <section className="customer-section" id="my-bookings">
          {" "}
          <h2>My Bookings</h2>
          {bookings.length === 0 ? (
            <p>You have no bookings yet.</p>
          ) : (
            <div className="customer-table-wrapper">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>{booking.room_number}</td>
                      <td>{booking.check_in}</td>
                      <td>{booking.check_out}</td>
                      <td>{Number(booking.total_price).toLocaleString()}</td>
                      <td>{booking.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
      {activeTab === "payments" && (
        <section className="customer-section" id="payment-history">
          {" "}
          <h2>Payment History</h2>
          {payments.length === 0 ? (
            <p>You have no payment records yet.</p>
          ) : (
            <div className="customer-table-wrapper">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Room</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((payment) => (
                    <tr key={payment.id}>
                      <td>#{payment.booking_id}</td>
                      <td>{payment.room_number}</td>
                      <td>{Number(payment.amount).toLocaleString()}</td>
                      <td>{payment.payment_method}</td>
                      <td>{payment.status}</td>
                      <td>{payment.payment_date || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </main>
  );
}

export default CustomerDashboard;
