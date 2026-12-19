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

  const [cancellingBooking, setCancellingBooking] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationLoading, setCancellationLoading] = useState(false);
  const [cancellationMessage, setCancellationMessage] = useState("");
  const [cancellationError, setCancellationError] = useState("");
  const navigate = useNavigate();
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    address: "",
    date_of_birth: "",
  });

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const handleLogout = () => {
    sessionStorage.removeItem("hotel_token");
    sessionStorage.removeItem("hotel_user");
    navigate("/login", { replace: true });
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();

    try {
      setProfileSaving(true);
      setProfileError("");
      setProfileMessage("");

      const updatedProfile = await apiRequest("/customers/me/", {
        method: "PATCH",
        body: JSON.stringify({
          address: profileForm.address,
          date_of_birth: profileForm.date_of_birth || null,
        }),
      });

      setProfileForm({
        address: updatedProfile.address || "",
        date_of_birth: updatedProfile.date_of_birth || "",
      });

      setProfile((previous) => ({
        ...previous,
        ...updatedProfile,
      }));

      setProfileMessage("Your profile has been updated successfully.");
      setIsEditingProfile(false);
    } catch (err) {
      setProfileError(err.message || "Unable to update your profile.");
    } finally {
      setProfileSaving(false);
    }
  };
  const handleCancelBooking = async (bookingId) => {
    if (!cancellationReason.trim()) {
      setCancellationError("Please provide a reason for cancellation.");
      return;
    }

    try {
      setCancellationLoading(true);
      setCancellationError("");
      setCancellationMessage("");

      const result = await apiRequest(`/bookings/${bookingId}/cancel/`, {
        method: "POST",
        body: JSON.stringify({
          reason: cancellationReason.trim(),
        }),
      });

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: result.status }
            : booking,
        ),
      );

      setCancellationMessage(
        result.message || "Booking cancelled successfully.",
      );
      setCancellingBooking(null);
      setCancellationReason("");
    } catch (err) {
      setCancellationError(err.message || "Unable to cancel this booking.");
    } finally {
      setCancellationLoading(false);
    }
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

        setProfileForm({
          address: profileData.address || "",
          date_of_birth: profileData.date_of_birth || "",
        });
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
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/rooms">Rooms</NavLink>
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
        <section className="customer-section" id="my-profile">
          <div className="profile-section-header">
            <div>
              <h2>My Profile</h2>
              <p>View and manage your personal information.</p>
            </div>

            {!isEditingProfile && (
              <button
                type="button"
                className="profile-edit-button"
                onClick={() => {
                  setProfileForm({
                    address: profile?.address || "",
                    date_of_birth: profile?.date_of_birth || "",
                  });
                  setProfileError("");
                  setProfileMessage("");
                  setIsEditingProfile(true);
                }}
              >
                Edit Profile
              </button>
            )}
          </div>

          {profileMessage && (
            <p className="profile-success">{profileMessage}</p>
          )}

          {profileError && <p className="profile-error">{profileError}</p>}

          {!isEditingProfile ? (
            <div className="profile-details">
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
              <p>
                <strong>Date of Birth:</strong>{" "}
                {profile?.date_of_birth || "Not provided"}
              </p>
            </div>
          ) : (
            <form className="profile-edit-form" onSubmit={handleProfileSave}>
              <div className="profile-form-group">
                <label>Username</label>
                <input type="text" value={profile?.username || ""} disabled />
              </div>

              <div className="profile-form-group">
                <label>Email</label>
                <input type="email" value={profile?.email || ""} disabled />
              </div>

              <div className="profile-form-group">
                <label>Phone</label>
                <input type="text" value={profile?.phone || ""} disabled />
              </div>

              <div className="profile-form-group">
                <label htmlFor="customer-address">Address</label>
                <textarea
                  id="customer-address"
                  value={profileForm.address}
                  onChange={(event) =>
                    setProfileForm({
                      ...profileForm,
                      address: event.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <div className="profile-form-group">
                <label htmlFor="customer-date-of-birth">Date of Birth</label>
                <input
                  id="customer-date-of-birth"
                  type="date"
                  value={profileForm.date_of_birth}
                  onChange={(event) =>
                    setProfileForm({
                      ...profileForm,
                      date_of_birth: event.target.value,
                    })
                  }
                />
              </div>

              <div className="profile-form-actions">
                <button type="submit" disabled={profileSaving}>
                  {profileSaving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsEditingProfile(false);
                    setProfileError("");
                    setProfileForm({
                      address: profile?.address || "",
                      date_of_birth: profile?.date_of_birth || "",
                    });
                  }}
                  disabled={profileSaving}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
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
          <div className="profile-section-header">
            <div>
              <h2>My Bookings</h2>
              <p>View your reservations, stay details and payment balances.</p>
            </div>
          </div>

          {bookings.length === 0 ? (
            <p>You have no bookings yet.</p>
          ) : (
            <div className="customer-table-wrapper">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Room</th>
                    <th>Check-in</th>
                    <th>Check-out</th>
                    <th>Guests</th>
                    <th>Total</th>
                    <th>Paid</th>
                    <th>Balance</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>#{booking.id}</td>
                      <td>{booking.room_number}</td>
                      <td>{booking.check_in}</td>
                      <td>{booking.check_out}</td>
                      <td>{booking.number_of_guests}</td>
                      <td>{Number(booking.total_price).toLocaleString()}</td>
                      <td>{Number(booking.amount_paid).toLocaleString()}</td>
                      <td>
                        {Number(booking.outstanding_balance).toLocaleString()}
                      </td>
                      <td>{booking.payment_status}</td>
                      <td>{booking.status.replaceAll("_", " ")}</td>
                      <td>
                        {["PENDING", "CONFIRMED"].includes(
                          booking.status?.toUpperCase(),
                        ) ? (
                          <button
                            type="button"
                            className="cancel-booking-btn"
                            onClick={() => {
                              setCancellingBooking(booking.id);
                              setCancellationReason("");
                              setCancellationError("");
                              setCancellationMessage("");
                            }}
                          >
                            Cancel Booking
                          </button>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {cancellingBooking !== null && (
            <div className="cancellation-panel">
              <h3>Cancel Booking #{cancellingBooking}</h3>
              <p>Please tell us why you want to cancel this booking.</p>

              <textarea
                value={cancellationReason}
                onChange={(event) => setCancellationReason(event.target.value)}
                placeholder="Enter your cancellation reason..."
                rows={4}
              />

              {cancellationError && (
                <p className="cancellation-error">{cancellationError}</p>
              )}

              <div className="cancellation-actions">
                <button
                  type="button"
                  onClick={() => {
                    setCancellingBooking(null);
                    setCancellationReason("");
                    setCancellationError("");
                  }}
                  disabled={cancellationLoading}
                >
                  Keep Booking
                </button>

                <button
                  type="button"
                  onClick={() => handleCancelBooking(cancellingBooking)}
                  disabled={cancellationLoading}
                >
                  {cancellationLoading
                    ? "Cancelling..."
                    : "Confirm Cancellation"}
                </button>
              </div>
            </div>
          )}

          {cancellationMessage && (
            <p className="cancellation-success">{cancellationMessage}</p>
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
