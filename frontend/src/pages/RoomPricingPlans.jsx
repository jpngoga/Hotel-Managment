import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import "./RoomPricingPlans.css";

const emptyForm = {
  name: "",
  pricing_type: "STANDARD",
  category: "",
  price_per_night: "",
  start_date: "",
  end_date: "",
  event_name: "",
  priority: 1,
  is_active: true,
};

function RoomPricingPlans() {
  const [plans, setPlans] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [plansData, categoriesData] = await Promise.all([
        apiRequest("/rooms/pricing-plans/"),
        apiRequest("/rooms/categories/"),
      ]);

      setPlans(Array.isArray(plansData) ? plansData : plansData?.results || []);
      setCategories(
        Array.isArray(categoriesData)
          ? categoriesData
          : categoriesData?.results || [],
      );
    } catch (err) {
      setError(err.message || "Could not load pricing plans.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleEdit = (plan) => {
    setEditingId(plan.id);
    setForm({
      name: plan.name || "",
      pricing_type: plan.pricing_type || "STANDARD",
      category: plan.category ? String(plan.category) : "",
      price_per_night: plan.price_per_night || "",
      start_date: plan.start_date || "",
      end_date: plan.end_date || "",
      event_name: plan.event_name || "",
      priority: plan.priority ?? 1,
      is_active: plan.is_active ?? true,
    });

    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      ...form,
      category: form.category ? Number(form.category) : null,
      price_per_night: Number(form.price_per_night),
      priority: Number(form.priority),
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      event_name: form.pricing_type === "EVENT" ? form.event_name : "",
    };

    try {
      const endpoint = editingId
        ? `/rooms/pricing-plans/${editingId}/`
        : "/rooms/pricing-plans/";

      await apiRequest(endpoint, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setMessage(
        editingId
          ? "Pricing plan updated successfully."
          : "Pricing plan created successfully.",
      );

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Could not save pricing plan.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plan) => {
    if (!window.confirm(`Delete pricing plan "${plan.name}"?`)) return;

    setError("");
    setMessage("");

    try {
      await apiRequest(`/rooms/pricing-plans/${plan.id}/`, {
        method: "DELETE",
      });

      setMessage("Pricing plan deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not delete pricing plan.");
    }
  };

  const formatPrice = (price) => Number(price || 0).toLocaleString();

  return (
    <div className="pricing-page">
      <div className="pricing-heading">
        <div>
          <h2>Room Pricing Plans</h2>
          <p>Manage standard, weekend, seasonal and event room rates.</p>
        </div>
        <span className="pricing-count">{plans.length} plans</span>
      </div>

      {error && <div className="pricing-alert error">{error}</div>}
      {message && <div className="pricing-alert success">{message}</div>}

      <section className="pricing-form-card">
        <h3>{editingId ? "Edit Pricing Plan" : "Create Pricing Plan"}</h3>

        <form onSubmit={handleSubmit}>
          <div className="pricing-form-grid">
            <label>
              Plan Name
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Christmas Season"
                required
              />
            </label>

            <label>
              Pricing Type
              <select
                name="pricing_type"
                value={form.pricing_type}
                onChange={handleChange}
              >
                <option value="STANDARD">Standard</option>
                <option value="WEEKEND">Weekend</option>
                <option value="SEASONAL">Seasonal</option>
                <option value="EVENT">Event</option>
              </select>
            </label>

            <label>
              Room Category
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <option value="">All Room Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Price Per Night
              <input
                type="number"
                name="price_per_night"
                value={form.price_per_night}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                placeholder="Enter nightly price"
                required
              />
            </label>

            <label>
              Start Date
              <input
                type="date"
                name="start_date"
                value={form.start_date}
                onChange={handleChange}
                required={
                  form.pricing_type === "SEASONAL" ||
                  form.pricing_type === "EVENT"
                }
              />
            </label>

            <label>
              End Date
              <input
                type="date"
                name="end_date"
                value={form.end_date}
                onChange={handleChange}
                required={
                  form.pricing_type === "SEASONAL" ||
                  form.pricing_type === "EVENT"
                }
              />
            </label>

            {form.pricing_type === "EVENT" && (
              <label>
                Event Name
                <input
                  name="event_name"
                  value={form.event_name}
                  onChange={handleChange}
                  placeholder="e.g. New Year Celebration"
                  required
                />
              </label>
            )}

            <label>
              Priority
              <input
                type="number"
                name="priority"
                value={form.priority}
                onChange={handleChange}
                min="1"
                step="1"
                required
              />
              <small>
                Higher priority takes precedence when plans overlap.
              </small>
            </label>
          </div>

          <label className="pricing-active-toggle">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
            />
            Active pricing plan
          </label>

          <div className="pricing-form-actions">
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Plan" : "Create Plan"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="pricing-table-card">
        <h3>Existing Pricing Plans</h3>

        {loading ? (
          <p className="pricing-empty">Loading pricing plans...</p>
        ) : plans.length === 0 ? (
          <p className="pricing-empty">
            No pricing plans have been created yet.
          </p>
        ) : (
          <div className="pricing-table-wrapper">
            <table className="pricing-table">
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Type</th>
                  <th>Category</th>
                  <th>Price / Night</th>
                  <th>Date Range</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {plans.map((plan) => (
                  <tr key={plan.id}>
                    <td>
                      <strong>{plan.name}</strong>
                      {plan.event_name && <small>{plan.event_name}</small>}
                    </td>
                    <td>{plan.pricing_type}</td>
                    <td>{plan.category_name || "All Categories"}</td>
                    <td>{formatPrice(plan.price_per_night)}</td>
                    <td>
                      {plan.start_date || "—"} to {plan.end_date || "—"}
                    </td>
                    <td>{plan.priority}</td>
                    <td>
                      <span
                        className={
                          plan.is_active
                            ? "pricing-status active"
                            : "pricing-status inactive"
                        }
                      >
                        {plan.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="pricing-row-actions">
                        <button type="button" onClick={() => handleEdit(plan)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(plan)}
                        >
                          Delete
                        </button>
                      </div>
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

export default RoomPricingPlans;
