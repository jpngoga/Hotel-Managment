function Employees({
  employees,
  employeesLoading,
  employeesError,
  editingEmployee,
  setEditingEmployee,
  openEditEmployeeForm,
  employeeSearch,
  setEmployeeSearch,
  employeeMessage,
  showEmployeeForm,
  setShowEmployeeForm,
  employeeForm,
  setEmployeeForm,
  savingEmployee,
  openAddEmployeeForm,
  handleEmployeeSubmit,
  handleEmployeeStatusChange,
  handleEmployeeFormChange,
  emptyEmployeeForm,
  employeeToChangeStatus,
  setEmployeeToChangeStatus,
  confirmEmployeeStatusChange,
}) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Employee Management</h2>
          <p>View and manage your hotel staff.</p>
        </div>

        <button onClick={openAddEmployeeForm}>+ Add Employee</button>

        {employeeMessage && (
          <p className="success-message">{employeeMessage}</p>
        )}

        {showEmployeeForm && (
          <form onSubmit={handleEmployeeSubmit} className="employee-form">
            <h3>{editingEmployee ? "Edit Employee" : "Add New Employee"}</h3>
            <label>Full Name</label>
            <input
              name="full_name"
              value={employeeForm.full_name}
              onChange={handleEmployeeFormChange}
              placeholder="Enter full name"
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={employeeForm.email}
              onChange={handleEmployeeFormChange}
              placeholder="Enter email address"
              required
            />

            <label>Phone Number</label>
            <input
              name="phone"
              value={employeeForm.phone}
              onChange={handleEmployeeFormChange}
              placeholder="Enter phone number"
            />

            <label>Position</label>
            <input
              name="position"
              value={employeeForm.position}
              onChange={handleEmployeeFormChange}
              placeholder="e.g. Receptionist"
              required
            />

            <label>Salary (RWF)</label>
            <input
              type="number"
              name="salary"
              value={employeeForm.salary}
              onChange={handleEmployeeFormChange}
              min="0"
              step="0.01"
              placeholder="Enter salary"
              required
            />

            <label>Hire Date</label>
            <input
              type="date"
              name="hire_date"
              value={employeeForm.hire_date}
              onChange={handleEmployeeFormChange}
              required
            />

            <label>Employment Status</label>
            <select
              name="employment_status"
              value={employeeForm.employment_status}
              onChange={handleEmployeeFormChange}
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="ON_LEAVE">On Leave</option>
            </select>

            <label>Address</label>
            <textarea
              name="address"
              value={employeeForm.address}
              onChange={handleEmployeeFormChange}
              placeholder="Enter employee address"
            />

            <div className="employee-form-actions">
              <button type="submit" disabled={savingEmployee}>
                {savingEmployee
                  ? "Saving..."
                  : editingEmployee
                    ? "Update Employee"
                    : "Save Employee"}{" "}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowEmployeeForm(false);
                  setEmployeeForm(emptyEmployeeForm);
                  setEditingEmployee(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
      <input
        type="text"
        placeholder="Search by name, email or position..."
        value={employeeSearch}
        onChange={(e) => setEmployeeSearch(e.target.value)}
        className="customer-search"
      />

      {employeesLoading && <p>Loading employees...</p>}
      {employeesError && <p className="error-message">{employeesError}</p>}
      {!employeesLoading && !employeesError && employees.length === 0 && (
        <p>No employees found.</p>
      )}
      {!employeesLoading && employees.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Position</th>
                <th>Salary</th>
                <th>Hire Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {employees
                .filter((employee) => {
                  const search = employeeSearch.toLowerCase();

                  return (
                    (employee.full_name || "").toLowerCase().includes(search) ||
                    (employee.email || "").toLowerCase().includes(search) ||
                    (employee.position || "").toLowerCase().includes(search)
                  );
                })
                .map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.full_name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.phone || "N/A"}</td>
                    <td>{employee.position}</td>
                    <td>RWF {Number(employee.salary).toLocaleString()}</td>
                    <td>{employee.hire_date || "N/A"}</td>
                    <td>
                      <span
                        className={`employee-status ${(
                          employee.employment_status || ""
                        ).toLowerCase()}`}
                      >
                        {employee.employment_status || "N/A"}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="employee-edit-btn"
                        onClick={() => openEditEmployeeForm(employee)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="employee-status-btn"
                        onClick={() => handleEmployeeStatusChange(employee)}
                      >
                        {employee.employment_status === "INACTIVE"
                          ? "Reactivate"
                          : "Deactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
      {employeeToChangeStatus && (
        <div className="employee-modal-overlay">
          <div
            className="employee-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="employee-modal-title"
          >
            <h3 id="employee-modal-title">
              {employeeToChangeStatus.employment_status === "INACTIVE"
                ? "Reactivate Employee"
                : "Deactivate Employee"}
            </h3>

            <p>
              Are you sure you want to{" "}
              {employeeToChangeStatus.employment_status === "INACTIVE"
                ? "reactivate"
                : "deactivate"}{" "}
              <strong>{employeeToChangeStatus.full_name}</strong>?
            </p>

            <p className="employee-modal-warning">
              {employeeToChangeStatus.employment_status === "INACTIVE"
                ? "This employee will be marked as active."
                : "This employee will be marked as inactive. Their records will be preserved."}
            </p>

            <div className="employee-modal-actions">
              <button
                type="button"
                className="employee-modal-cancel"
                onClick={() => setEmployeeToChangeStatus(null)}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  employeeToChangeStatus.employment_status === "INACTIVE"
                    ? "employee-modal-reactivate"
                    : "employee-modal-deactivate"
                }
                onClick={confirmEmployeeStatusChange}
              >
                {employeeToChangeStatus.employment_status === "INACTIVE"
                  ? "Yes, Reactivate"
                  : "Yes, Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;
