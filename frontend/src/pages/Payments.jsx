import { useState } from "react";
import {
  CreditCard,
  Wallet,
  CheckCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
function Payments({
  payments,
  paymentsLoading,
  paymentsError,
  paymentSearch,
  setPaymentSearch,
  onRefresh,
  userRole,
  onDeletePayment,
  onConfirmDeletePayment,
  paymentToDelete,
  deletingPayment,
  paymentDeleteError,
  onCancelDeletePayment,
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const completedPayments = payments.filter(
    (payment) => payment.status === "COMPLETED",
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "PENDING",
  );

  const totalCollected = completedPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  );

  const stats = [
    {
      title: "Total Collected",
      value: `RWF ${totalCollected.toLocaleString()}`,
      change: "From completed payments",
      icon: Wallet,
      color: "green",
    },
    {
      title: "Total Transactions",
      value: payments.length,
      change: "All recorded transactions",
      icon: CreditCard,
      color: "blue",
    },
    {
      title: "Successful Payments",
      value: completedPayments.length,
      change: "Completed transactions",
      icon: CheckCircle,
      color: "green",
    },
    {
      title: "Pending Payments",
      value: pendingPayments.length,
      change: "Awaiting completion",
      icon: Clock,
      color: "orange",
    },
  ];
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Payments Management</h2>
          <p>View and monitor hotel payment transactions.</p>
        </div>
      </div>
      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={23} />
              </div>

              <p>{stat.title}</p>

              <h2>{paymentsLoading ? "..." : stat.value}</h2>

              <span>{stat.change}</span>
            </div>
          );
        })}
      </section>
      <div className="payment-toolbar">
        <input
          type="text"
          placeholder="Search by transaction reference..."
          value={paymentSearch}
          onChange={(e) => setPaymentSearch(e.target.value)}
          className="customer-search"
        />

        <select
          className="payment-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All statuses</option>
          <option value="COMPLETED">Completed</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>

        <button
          type="button"
          className="payment-refresh"
          onClick={onRefresh}
          disabled={paymentsLoading}
        >
          <RefreshCw size={16} />
          {paymentsLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {paymentsLoading && <p>Loading payments...</p>}

      {paymentsError && <p className="error-message">{paymentsError}</p>}

      {!paymentsLoading && !paymentsError && payments.length === 0 && (
        <p>No payment records found.</p>
      )}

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
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {payments
                .filter((payment) => {
                  const matchesSearch = (payment.transaction_reference || "")
                    .toLowerCase()
                    .includes(paymentSearch.toLowerCase());

                  const matchesStatus =
                    statusFilter === "ALL" || payment.status === statusFilter;

                  return matchesSearch && matchesStatus;
                })
                .map((payment) => (
                  <tr key={payment.id}>
                    <td>#{payment.id}</td>
                    <td>
                      #
                      {typeof payment.booking === "object"
                        ? payment.booking?.id
                        : payment.booking}
                    </td>
                    <td>RWF {Number(payment.amount).toLocaleString()}</td>
                    <td>{payment.payment_method || "N/A"}</td>{" "}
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
                    <td>
                      {userRole === "ADMIN" && (
                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => onDeletePayment(payment.id)}
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {paymentToDelete !== null && userRole === "ADMIN" && (
        <div className="payment-modal-overlay">
          <div
            className="payment-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-delete-title"
          >
            <div className="payment-modal-icon">
              <span>!</span>
            </div>

            <h2 id="payment-delete-title">Delete Payment?</h2>

            <p>
              Are you sure you want to permanently delete payment #
              {paymentToDelete}?
            </p>

            <p className="payment-modal-warning">
              This action cannot be undone. The payment record will be removed
              from the system.
            </p>

            {paymentDeleteError && (
              <p className="payment-modal-error" role="alert">
                {paymentDeleteError}
              </p>
            )}

            <div className="payment-modal-actions">
              <button
                type="button"
                className="payment-modal-cancel"
                onClick={onCancelDeletePayment}
                disabled={deletingPayment}
              >
                Cancel
              </button>

              <button
                type="button"
                className="payment-modal-confirm"
                onClick={onConfirmDeletePayment}
                disabled={deletingPayment}
              >
                {deletingPayment ? "Deleting..." : "Delete Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
