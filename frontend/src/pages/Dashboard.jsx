
import {
  BedDouble,
  CalendarDays,
  Users,
  CreditCard,
  ArrowUpRight,
  CheckCircle,
  Clock,
} from "lucide-react";

function Dashboard({
  dashboardData,
  bookings,
  bookingsError,
  dashboardError,
  loading,
  setSelectedPage,
  getCustomerName,
  getRoomName,
}) {
  const formatCurrency = (amount) =>
    Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const stats = [
    {
      title: "Total Rooms",
      value: dashboardData?.total_rooms ?? 0,
      change: "Registered hotel rooms",
      icon: BedDouble,
      color: "blue",
    },
    {
      title: "Total Bookings",
      value: dashboardData?.total_bookings ?? 0,
      change: "All reservations",
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "Customers",
      value: dashboardData?.total_customers ?? 0,
      change: "Registered customers",
      icon: Users,
      color: "green",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardData?.total_revenue),
      change: "Completed payments",
      icon: CreditCard,
      color: "orange",
    },
  ];

  const availableRooms = dashboardData?.available_rooms ?? 0;
  const totalRooms = dashboardData?.total_rooms ?? 0;
  const maintenanceRooms = Math.max(totalRooms - availableRooms, 0);

  const availablePercentage =
    totalRooms > 0 ? (availableRooms / totalRooms) * 100 : 0;

  const maintenancePercentage =
    totalRooms > 0 ? (maintenanceRooms / totalRooms) * 100 : 0;

  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <>
      <section className="welcome-section">
        <div>
          <h2>Hotel Overview</h2>
          <p>
            Monitor your hotel performance and daily activities.
          </p>
        </div>

        <button className="date-button">
          <CalendarDays size={17} />
          {currentMonth}
        </button>
      </section>

      {dashboardError && (
        <p className="error-message">
          Could not load dashboard statistics: {dashboardError}
        </p>
      )}

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>

              <p>{stat.title}</p>

              <h2>
                {stat.title === "Total Revenue" ? "RWF " : ""}
                {loading ? "..." : stat.value}
              </h2>

              <span>{stat.change}</span>
            </div>
          );
        })}
      </section>

      <section className="content-grid">
        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Recent Bookings</h3>
              <p>Latest hotel reservations</p>
            </div>

            <button
              className="view-button"
              onClick={() => setSelectedPage("Bookings")}
            >
              View all <ArrowUpRight size={16} />
            </button>
          </div>

          {bookingsError && (
            <p className="error-message">
              Could not load bookings: {bookingsError}
            </p>
          )}

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Room</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="4">Loading bookings...</td>
                  </tr>
                ) : bookings.length === 0 ? (
                  <tr>
                    <td colSpan="4">No bookings found.</td>
                  </tr>
                ) : (
                  bookings.slice(0, 5).map((booking) => {
                    const status = (
                      booking.status || "PENDING"
                    ).toLowerCase();

                    return (
                      <tr key={booking.id}>
                        <td>#{booking.id}</td>
                        <td>{getCustomerName(booking.customer)}</td>
                        <td>{getRoomName(booking.room)}</td>
                        <td>
                          <span className={`status ${status}`}>
                            {status === "confirmed" ? (
                              <CheckCircle size={13} />
                            ) : (
                              <Clock size={13} />
                            )}
                            {booking.status || "Pending"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header">
            <div>
              <h3>Room Availability</h3>
              <p>Current room status</p>
            </div>
          </div>

          <div className="availability-item">
            <div className="availability-label">
              <span>Available Rooms</span>
              <strong>{loading ? "..." : availableRooms}</strong>
            </div>

            <div className="progress">
              <div
                className="progress-fill available-fill"
                style={{ width: `${availablePercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="availability-item">
            <div className="availability-label">
              <span>Under Maintenance</span>
              <strong>{loading ? "..." : maintenanceRooms}</strong>
            </div>

            <div className="progress">
              <div
                className="progress-fill maintenance-fill"
                style={{ width: `${maintenancePercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="availability-note">
            <CheckCircle size={17} />
            {loading
              ? "Loading room availability..."
              : maintenanceRooms === 0
                ? "All registered rooms are currently available."
                : `${maintenanceRooms} room(s) currently under maintenance.`}
          </div>
        </div>
      </section>

      <footer className="footer">
        © 2026 GrandStay Hotel Management System.
        All rights reserved.
      </footer>
    </>
  );
}

export default Dashboard;
