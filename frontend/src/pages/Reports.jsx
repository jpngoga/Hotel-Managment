import { useState } from "react";
function Reports({
  dashboardData,
  reportLoading,
  dashboardError,
  fetchReportData,
  analyticsData,
  analyticsLoading,
  analyticsError,
  fetchAnalyticsData,
}) {
  const today = new Date();
  const localDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [startDate, setStartDate] = useState(localDate(firstDayOfMonth));
  const [endDate, setEndDate] = useState(localDate(today));

  const handleExportCSV = () => {
    if (!analyticsData) return;

    const rows = [
      ["GrandStay Hotel - Performance Analytics"],
      ["Start Date", analyticsData.start_date],
      ["End Date", analyticsData.end_date],
      [],
      ["Summary"],
      ["Metric", "Value"],
      ["Total Bookings", analyticsData.total_bookings],
      ["Pending Bookings", analyticsData.pending_bookings],
      ["Confirmed Bookings", analyticsData.confirmed_bookings],
      ["Checked-in Bookings", analyticsData.checked_in_bookings],
      ["Completed Bookings", analyticsData.completed_bookings],
      ["Cancelled Bookings", analyticsData.cancelled_bookings],
      ["Total Revenue", analyticsData.total_revenue],
      ["Occupied Room Nights", analyticsData.occupied_room_nights],
      ["Total Room Nights", analyticsData.total_room_nights],
      ["Occupancy Rate", analyticsData.occupancy_rate],
      [],
      ["Booking Trends"],
      ["Date", "Bookings"],
      ...(analyticsData.booking_trends || []).map((item) => [
        item.period,
        item.bookings,
      ]),
      [],
      ["Revenue Trends"],
      ["Date", "Revenue"],
      ...(analyticsData.revenue_trends || []).map((item) => [
        item.period,
        item.revenue,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `grandstay-analytics-${analyticsData.start_date}-to-${analyticsData.end_date}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const bookingTrends = analyticsData?.booking_trends || [];
  const revenueTrends = analyticsData?.revenue_trends || [];

  const maxBookings = Math.max(
    ...bookingTrends.map((item) => item.bookings),
    1,
  );

  const maxRevenue = Math.max(
    ...revenueTrends.map((item) => Number(item.revenue)),
    1,
  );
  return (
    <div className="page-content reports-page">
      {" "}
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
      <div className="analytics-filters">
        <div>
          <label htmlFor="report-start-date">Start Date</label>
          <input
            id="report-start-date"
            type="date"
            value={startDate}
            max={endDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="report-end-date">End Date</label>
          <input
            id="report-end-date"
            type="date"
            value={endDate}
            min={startDate}
            max={localDate(today)}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <button
          onClick={() => fetchAnalyticsData(startDate, endDate)}
          disabled={analyticsLoading || !startDate || !endDate}
        >
          {analyticsLoading ? "Loading Analytics..." : "Generate Analytics"}
        </button>
      </div>
      {analyticsError && <p className="error-message">{analyticsError}</p>}
      {dashboardError && <p className="error-message">{dashboardError}</p>}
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
            <h2>RWF {Number(dashboardData.total_revenue).toLocaleString()}</h2>
          </div>
        </div>
      )}
      {analyticsLoading && <p>Generating analytics...</p>}
      {analyticsData && !analyticsLoading && (
        <section className="analytics-section">
          <h2>Performance Analytics</h2>

          <p>
            Reporting period: {analyticsData.start_date} to{" "}
            {analyticsData.end_date}
          </p>

          <div className="analytics-actions">
            <button type="button" onClick={handleExportCSV}>
              Export CSV
            </button>

            <button type="button" onClick={handlePrint}>
              Print / Save PDF
            </button>
          </div>

          <div className="report-grid">
            <div className="stat-card">
              <p>Total Bookings</p>
              <h2>{analyticsData.total_bookings}</h2>
            </div>

            <div className="stat-card">
              <p>Pending Bookings</p>
              <h2>{analyticsData.pending_bookings}</h2>
            </div>

            <div className="stat-card">
              <p>Confirmed Bookings</p>
              <h2>{analyticsData.confirmed_bookings}</h2>
            </div>

            <div className="stat-card">
              <p>Checked-in Bookings</p>
              <h2>{analyticsData.checked_in_bookings}</h2>
            </div>

            <div className="stat-card">
              <p>Completed Bookings</p>
              <h2>{analyticsData.completed_bookings}</h2>
            </div>

            <div className="stat-card">
              <p>Cancelled Bookings</p>
              <h2>{analyticsData.cancelled_bookings}</h2>
            </div>

            <div className="stat-card">
              <p>Period Revenue</p>
              <h2>
                RWF {Number(analyticsData.total_revenue).toLocaleString()}
              </h2>
            </div>

            <div className="stat-card">
              <p>Occupied Room Nights</p>
              <h2>{analyticsData.occupied_room_nights}</h2>
            </div>

            <div className="stat-card">
              <p>Total Room Nights</p>
              <h2>{analyticsData.total_room_nights}</h2>
            </div>

            <div className="stat-card">
              <p>Occupancy Rate</p>
              <h2>{analyticsData.occupancy_rate}%</h2>
            </div>
          </div>
          <div className="analytics-charts">
            <div className="chart-card">
              <h3>Daily Booking Trends</h3>

              {bookingTrends.length === 0 ? (
                <p>No booking data for this period.</p>
              ) : (
                <div className="trend-chart">
                  {bookingTrends.map((item) => (
                    <div className="trend-column" key={item.period}>
                      <span>{item.bookings}</span>

                      <div className="trend-bar-container">
                        <div
                          className="trend-bar booking-bar"
                          style={{
                            height: `${(item.bookings / maxBookings) * 100}%`,
                          }}
                        />
                      </div>

                      <small>{item.period.slice(5)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="chart-card">
              <h3>Daily Revenue Trends</h3>

              {revenueTrends.length === 0 ? (
                <p>No revenue data for this period.</p>
              ) : (
                <div className="trend-chart">
                  {revenueTrends.map((item) => (
                    <div className="trend-column" key={item.period}>
                      <span>{Number(item.revenue).toLocaleString()}</span>

                      <div className="trend-bar-container">
                        <div
                          className="trend-bar revenue-bar"
                          style={{
                            height: `${
                              (Number(item.revenue) / maxRevenue) * 100
                            }%`,
                          }}
                        />
                      </div>

                      <small>{item.period.slice(5)}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Reports;
