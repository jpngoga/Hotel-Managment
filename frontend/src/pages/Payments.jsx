function Payments({
  payments,
  paymentsLoading,
  paymentsError,
  paymentSearch,
  setPaymentSearch,
}) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Payments Management</h2>
          <p>View and monitor hotel payment transactions.</p>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search by transaction reference..."
        value={paymentSearch}
        onChange={(e) => setPaymentSearch(e.target.value)}
        className="customer-search"
      />

      {paymentsLoading && <p>Loading payments...</p>}

      {paymentsError && (
        <p className="error-message">{paymentsError}</p>
      )}

      {!paymentsLoading &&
        !paymentsError &&
        payments.length === 0 && <p>No payment records found.</p>}

      {!paymentsLoading && payments.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Payment ID</th>
                <th>Booking ID</th>
                <th>Amount</th>
                <th>Payment Method</th>
                <th>Transaction Reference</th>
                <th>Payment Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {payments
                .filter((payment) =>
                  (payment.transaction_reference || "")
                    .toLowerCase()
                    .includes(paymentSearch.toLowerCase())
                )
                .map((payment) => (
                  <tr key={payment.id}>
                    <td>#{payment.id}</td>
                    <td>
                      #
                      {typeof payment.booking === "object"
                        ? payment.booking?.id
                        : payment.booking}
                    </td>
                    <td>
                      RWF {Number(payment.amount).toLocaleString()}
                    </td>
                    <td>{payment.method}</td>
                    <td>{payment.transaction_reference || "N/A"}</td>
                    <td>
                      {payment.payment_date
                        ? new Date(payment.payment_date).toLocaleDateString()
                        : "N/A"}
                    </td>
                    <td>
                      <span
                        className={`payment-status ${(
                          payment.status || ""
                        ).toLowerCase()}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Payments;
