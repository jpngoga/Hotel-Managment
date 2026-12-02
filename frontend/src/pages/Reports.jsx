function Reports({
  dashboardData,
  reportLoading,
  dashboardError,
  fetchReportData,
}) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Hotel Reports</h2>
          <p>Overview of your hotel's performance and operations.</p>
        </div>

        <button onClick={fetchReportData} disabled={reportLoading}>
          {reportLoading ? "Refreshing..." : "Refresh Reports"}
        </button>
      </div>

      {reportLoading && <p>Loading reports...</p>}

      {dashboardError && (
        <p className="error-message">{dashboardError}</p>
      )}

      {dashboardData && !reportLoading && (
        <div className="report-grid">
          <div className="stat-card">
            <p>Total Customers</p>
            <h2>{dashboardData.total_customers}</h2>
          </div>

          <div className="stat-card">
            <p>Total Employees</p>
            <h2>{dashboardData.total_employees}</h2>
          </div>

          <div className="stat-card">
            <p>Total Rooms</p>
            <h2>{dashboardData.total_rooms}</h2>
          </div>

          <div className="stat-card">
            <p>Available Rooms</p>
            <h2>{dashboardData.available_rooms}</h2>
          </div>

          <div className="stat-card">
            <p>Total Bookings</p>
            <h2>{dashboardData.total_bookings}</h2>
          </div>

          <div className="stat-card">
            <p>Pending Bookings</p>
            <h2>{dashboardData.pending_bookings}</h2>
          </div>

          <div className="stat-card">
            <p>Confirmed Bookings</p>
            <h2>{dashboardData.confirmed_bookings}</h2>
          </div>

          <div className="stat-card">
            <p>Cancelled Bookings</p>
            <h2>{dashboardData.cancelled_bookings}</h2>
          </div>

          <div className="stat-card">
            <p>Total Payments</p>
            <h2>{dashboardData.total_payments}</h2>
          </div>

          <div className="stat-card">
            <p>Completed Payments</p>
            <h2>{dashboardData.completed_payments}</h2>
          </div>

          <div className="stat-card">
            <p>Total Revenue</p>
            <h2>
              RWF {Number(dashboardData.total_revenue).toLocaleString()}
            </h2>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
