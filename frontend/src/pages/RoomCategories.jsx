import { useState } from "react";
import { apiRequest } from "../services/api";
import "./RoomCategories.css";
function RoomCategories({
  categories,
  categoriesLoading,
  categoriesError,
  fetchCategories,
}) {
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    default_price_per_night: "",
    default_capacity: "",
    amenities: "",
    is_active: true,
  });
  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      description: "",
      default_price_per_night: "",
      default_capacity: "",
      amenities: "",
      is_active: true,
    });

    setEditingCategory(null);
    setShowForm(false);
    setMessage("");
  };
  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name || "",
      code: category.code || "",
      description: category.description || "",
      default_price_per_night: category.default_price_per_night ?? "",
      default_capacity: category.default_capacity ?? "",
      amenities: category.amenities || "",
      is_active: category.is_active,
    });

    setShowForm(true);
    setMessage("");
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    const payload = {
      ...formData,
      default_price_per_night:
        formData.default_price_per_night === ""
          ? null
          : Number(formData.default_price_per_night),
      default_capacity:
        formData.default_capacity === ""
          ? null
          : Number(formData.default_capacity),
    };

    try {
      if (editingCategory) {
        await apiRequest(`/rooms/categories/${editingCategory.id}/`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/rooms/categories/", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setMessage(
        editingCategory
          ? "Category updated successfully."
          : "Category created successfully.",
      );

      resetForm();
      await fetchCategories();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };
  const toggleCategoryStatus = async (category) => {
    setMessage("");

    try {
      await apiRequest(`/rooms/categories/${category.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          is_active: !category.is_active,
        }),
      });

      setMessage(
        category.is_active
          ? "Category deactivated successfully."
          : "Category activated successfully.",
      );

      await fetchCategories();
    } catch (error) {
      setMessage(error.message);
    }
  };
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Room Categories</h2>
          <p>
            Manage your hotel's room categories, pricing, capacity, and
            amenities.
          </p>
        </div>

        <button onClick={openAddForm}>+ Add Category</button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {showForm && (
        <div className="form-container">
          <h3>
            {editingCategory ? "Edit Room Category" : "Add Room Category"}
          </h3>

          <form onSubmit={handleSubmit}>
            <label>
              Category Name
              <input
                type="text"
                value={formData.name}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    name: event.target.value,
                  })
                }
                placeholder="e.g. Executive Room"
                required
              />
            </label>

            <label>
              Category Code
              <input
                type="text"
                value={formData.code}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    code: event.target.value.toUpperCase(),
                  })
                }
                placeholder="e.g. EXEC"
                required
              />
            </label>

            <label>
              Description
              <textarea
                value={formData.description}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    description: event.target.value,
                  })
                }
                placeholder="e.g. Spacious room with premium furnishings and city views."
              />
            </label>

            <label>
              Default Price Per Night (RWF)
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.default_price_per_night}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    default_price_per_night: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Default Capacity
              <input
                type="number"
                min="1"
                value={formData.default_capacity}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    default_capacity: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Amenities
              <textarea
                value={formData.amenities}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    amenities: event.target.value,
                  })
                }
                placeholder="Wi-Fi, TV, Air conditioning"
              />
            </label>

            <label>
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(event) =>
                  setFormData({
                    ...formData,
                    is_active: event.target.checked,
                  })
                }
              />
              Active Category
            </label>

            <div className="form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Category"}
              </button>

              <button type="button" onClick={resetForm} disabled={saving}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {categoriesError && <p className="error-message">{categoriesError}</p>}

      {categoriesLoading ? (
        <p>Loading room categories...</p>
      ) : categories.length === 0 ? (
        <p>No room categories found.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Code</th>
                <th>Default Price / Night</th>
                <th>Capacity</th>
                <th>Amenities</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>{category.name}</td>
                  <td>{category.code}</td>
                  <td>
                    {category.default_price_per_night == null
                      ? "Not set"
                      : `RWF ${Number(
                          category.default_price_per_night,
                        ).toLocaleString()}`}
                  </td>
                  <td>
                    {category.default_capacity == null
                      ? "Not set"
                      : category.default_capacity}
                  </td>
                  <td>{category.amenities || "—"}</td>
                  <td>{category.is_active ? "Active" : "Inactive"}</td>
                  <td>
                    <button onClick={() => openEditForm(category)}>Edit</button>

                    <button onClick={() => toggleCategoryStatus(category)}>
                      {category.is_active ? "Deactivate" : "Activate"}
                    </button>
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

export default RoomCategories;
