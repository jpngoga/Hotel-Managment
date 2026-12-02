function Customers({
  customers,
  customersLoading,
  customersError,
  customerSearch,
  setCustomerSearch,
}) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Customer Management</h2>
          <p>View and manage registered hotel customers.</p>
        </div>
      </div>

      <input
        type="text"
        placeholder="Search customers by name or email..."
        value={customerSearch}
        onChange={(e) => setCustomerSearch(e.target.value)}
        className="customer-search"
      />

      {customersLoading && <p>Loading customers...</p>}

      {customersError && (
        <p className="error-message">{customersError}</p>
      )}

      {!customersLoading &&
        !customersError &&
        customers.length === 0 && <p>No customers found.</p>}

      {!customersLoading && customers.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Date of Birth</th>
              </tr>
            </thead>

            <tbody>
              {customers
                .filter((customer) => {
                  const userDetails = customer.user || {};
                  const name =
                    customer.full_name ||
                    customer.username ||
                    userDetails.username ||
                    "";
                  const email =
                    customer.email ||
                    userDetails.email ||
                    "";
                  const search = customerSearch.toLowerCase();

                  return (
                    name.toLowerCase().includes(search) ||
                    email.toLowerCase().includes(search)
                  );
                })
                .map((customer) => {
                  const userDetails = customer.user || {};

                  return (
                    <tr key={customer.id}>
                      <td>
                        {customer.full_name ||
                          customer.username ||
                          userDetails.username ||
                          "N/A"}
                      </td>
                      <td>
                        {customer.email ||
                          userDetails.email ||
                          "N/A"}
                      </td>
                      <td>
                        {customer.phone ||
                          userDetails.phone ||
                          "N/A"}
                      </td>
                      <td>{customer.address || "N/A"}</td>
                      <td>
                        {customer.date_of_birth ||
                          customer.dob ||
                          "N/A"}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Customers;
