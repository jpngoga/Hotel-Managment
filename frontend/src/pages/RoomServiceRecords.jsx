import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "./RoomServiceRecords.css";

const emptyForm = {
  room: "",
  record_type: "MAINTENANCE",
  title: "",
  description: "",
  status: "SCHEDULED",
  scheduled_date: "",
  completed_date: "",
  follow_up_date: "",
  cost: "0",
  findings: "",
  notes: "",
};

function RoomServiceRecords() {
  const [records, setRecords] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [recordsData, roomsData] = await Promise.all([
        apiRequest("/rooms/service-records/"),
        apiRequest("/rooms/"),
      ]);

      setRecords(
        Array.isArray(recordsData)
          ? recordsData
          : recordsData?.results || [],
      );

      setRooms(
        Array.isArray(roomsData) ? roomsData : roomsData?.results || [],
      );
    } catch (err) {
      setError(err.message || "Could not load maintenance records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    setForm({
      room: String(record.room || ""),
      record_type: record.record_type || "MAINTENANCE",
      title: record.title || "",
      description: record.description || "",
      status: record.status || "SCHEDULED",
      scheduled_date: record.scheduled_date || "",
      completed_date: record.completed_date || "",
      follow_up_date: record.follow_up_date || "",
      cost: record.cost ?? "0",
      findings: record.findings || "",
      notes: record.notes || "",
    });

    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      room: Number(form.room),
      cost: Number(form.cost || 0),
      completed_date: form.completed_date || null,
      follow_up_date: form.follow_up_date || null,
    };

    try {
      const endpoint = editingId
        ? `/rooms/service-records/${editingId}/`
        : "/rooms/service-records/";

      await apiRequest(endpoint, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setMessage(
        editingId
          ? "Service record updated successfully."
          : "Service record created successfully.",
      );

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Could not save service record.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    if (!window.confirm(`Delete "${record.title}"?`)) return;

    setError("");
    setMessage("");

    try {
      await apiRequest(`/rooms/service-records/${record.id}/`, {
        method: "DELETE",
      });

      setMessage("Service record deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not delete service record.");
    }
  };

  const filteredRecords = records.filter((record) => {
    const matchesType =
      typeFilter === "ALL" || record.record_type === typeFilter;
    const matchesStatus =
      statusFilter === "ALL" || record.status === statusFilter;

    return matchesType && matchesStatus;
  });

  const roomLabel = (record) => {
    const room = rooms.find((item) => item.id === record.room);
    return record.room_number || room?.room_number || `Room #${record.room}`;
  };

  return (
    <div className="service-page">
      <div className="service-heading">
        <div>
          <h2>Room Maintenance & Inspections</h2>
          <p>Schedule maintenance, record inspections, and track follow-ups.</p>
        </div>
        <span className="service-count">{records.length} records</span>
      </div>

      {error && <div className="service-alert error">{error}</div>}
      {message && <div className="service-alert success">{message}</div>}

      <section className="service-form-card">
        <h3>{editingId ? "Edit Service Record" : "Create Service Record"}</h3>

        <form onSubmit={handleSubmit}>
          <div className="service-form-grid">
            <label>
              Room
              <select
                name="room"
                value={form.room}
                onChange={handleChange}
                required
              >
                <option value="">Select room</option>
                {rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    Room {room.room_number}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Record Type
              <select
                name="record_type"
                value={form.record_type}
                onChange={handleChange}
                required
              >
                <option value="MAINTENANCE">Maintenance</option>
                <option value="INSPECTION">Inspection</option>
              </select>
            </label>

            <label>
              Title
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Air conditioning repair"
                required
                maxLength={200}
              />
            </label>

            <label>
              Status
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                required
              >
                <option value="SCHEDULED">Scheduled</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </label>

            <label>
              Scheduled Date
              <input
                type="date"
                name="scheduled_date"
                value={form.scheduled_date}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Completed Date
              <input
                type="date"
                name="completed_date"
                value={form.completed_date}
                onChange={handleChange}
              />
            </label>

            <label>
              Follow-up Date
              <input
                type="date"
                name="follow_up_date"
                value={form.follow_up_date}
                onChange={handleChange}
              />
            </label>

            <label>
              Cost (RWF)
              <input
                type="number"
                name="cost"
                value={form.cost}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </label>
          </div>

          <label className="service-full-field">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="2"
            />
          </label>

          <label className="service-full-field">
            Findings
            <textarea
              name="findings"
              value={form.findings}
              onChange={handleChange}
              rows="2"
            />
          </label>

          <label className="service-full-field">
            Notes
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              rows="2"
            />
          </label>

          <div className="service-form-actions">
            <button type="submit" disabled={saving || rooms.length === 0}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Record"
                  : "Create Record"}
            </button>

            {editingId && (
              <button type="button" className="service-cancel" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="service-records-section">
        <div className="service-records-heading">
          <h3>Service History</h3>

          <div className="service-filters">
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              aria-label="Filter by record type"
            >
              <option value="ALL">All Types</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="INSPECTION">Inspection</option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p>Loading service records...</p>
        ) : filteredRecords.length === 0 ? (
          <p className="service-empty">No service records found.</p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Room</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Scheduled</th>
                  <th>Status</th>
                  <th>Cost (RWF)</th>
                  <th>Follow-up</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{roomLabel(record)}</td>
                    <td>{record.record_type}</td>
                    <td>{record.title}</td>
                    <td>{record.scheduled_date}</td>
                    <td>
                      <span
                        className={`service-status ${record.status.toLowerCase()}`}
                      >
                        {record.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{Number(record.cost || 0).toLocaleString()}</td>
                    <td>{record.follow_up_date || "—"}</td>
                    <td className="service-actions">
                      <button type="button" onClick={() => handleEdit(record)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="service-delete"
                        onClick={() => handleDelete(record)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default RoomServiceRecords;
