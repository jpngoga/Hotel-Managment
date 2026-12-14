import { useState } from "react";
import { apiRequest } from "../services/api";
import "./Rooms.css";
import bedroom1 from "../assets/bedroom 1.png";
import bedroom2 from "../assets/Bedroom2.png";
import bedroom4 from "../assets/Bedroom4.png";
import bedroom7 from "../assets/Bedroom7.png";
function Rooms({
  rooms,
  categories,
  categoriesLoading,
  categoriesError,
  roomsLoading,
  roomsError,
  roomMessage,
  showRoomForm,
  setShowRoomForm,
  roomForm,
  setRoomForm,
  editingRoom,
  setEditingRoom,
  savingRoom,
  openAddRoomForm,
  openEditRoomForm,
  handleRoomFormChange,
  handleRoomSubmit,
  handleDeleteRoom,
  emptyRoomForm,
}) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const roomImages = {
    SINGLE: bedroom1,
    DOUBLE: bedroom2,
    DELUXE: bedroom4,
    SUITE: bedroom7,
  };

  const filteredRooms =
    statusFilter === "ALL"
      ? rooms
      : rooms.filter((room) => room.status === statusFilter);
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Room Management</h2>
          <p>Manage your hotel's rooms and availability.</p>
        </div>

        <button onClick={openAddRoomForm}>+ Add Room</button>
      </div>

      {roomsLoading && <p>Loading rooms...</p>}

      {roomsError && <p className="error-message">{roomsError}</p>}

      {roomMessage && <p className="success-message">{roomMessage}</p>}

      {!roomsLoading && !roomsError && rooms.length === 0 && (
        <p>No rooms found. Add your first room.</p>
      )}

      {rooms.length > 0 && (
        <>
          <div className="room-filter">
            <label htmlFor="room-status-filter">Filter by Room Status:</label>

            <select
              id="room-status-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="ALL">All Rooms</option>
              <option value="VACANT">Vacant</option>
              <option value="OCCUPIED">Occupied</option>
              <option value="RESERVED">Reserved</option>
              <option value="DIRTY">Dirty</option>
              <option value="CLEANING">Cleaning</option>
              <option value="OUT_OF_ORDER">Out of Order</option>
              <option value="AVAILABLE">Available (Legacy)</option>
              <option value="MAINTENANCE">Maintenance (Legacy)</option>
            </select>
          </div>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Room Number</th>
                  <th>Photo</th>
                  <th>Category</th>
                  <th>Price / Night</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRooms.map((room) => (
                  <tr key={room.id}>
                    <td>{room.room_number}</td>
                    <td>
                      <img
                        src={roomImages[room.room_type] || bedroom2}
                        alt={`${room.room_type} room`}
                        className="room-thumbnail"
                      />
                    </td>
                    <td>{room.category_name || room.room_type}</td>
                    <td>RWF {Number(room.price_per_night).toLocaleString()}</td>
                    <td>{room.capacity}</td>
                    <td>
                      <span
                        className={`room-status-badge ${room.status.toLowerCase()}`}
                      >
                        {room.status === "OUT_OF_ORDER"
                          ? "Out of Order"
                          : room.status === "MAINTENANCE"
                            ? "Maintenance"
                            : room.status === "AVAILABLE"
                              ? "Available"
                              : room.status.charAt(0) +
                                room.status.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td>
                      <button onClick={() => openEditRoomForm(room)}>
                        Edit
                      </button>
                      <button onClick={() => handleDeleteRoom(room)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {showRoomForm && (
        <form onSubmit={handleRoomSubmit} className="room-form">
          <h3>{editingRoom ? "Edit Room" : "Add New Room"}</h3>

          <label>Room Number</label>
          <input
            name="room_number"
            value={roomForm.room_number}
            onChange={handleRoomFormChange}
            required
          />

          <label>Room Category</label>

          {categoriesLoading ? (
            <p>Loading categories...</p>
          ) : (
            <select
              name="category"
              value={roomForm.category}
              onChange={handleRoomFormChange}
              required
            >
              <option value="">Select a category</option>

              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}

          {categoriesError && (
            <p className="error-message">{categoriesError}</p>
          )}

          <label>Description</label>
          <textarea
            name="description"
            value={roomForm.description}
            onChange={handleRoomFormChange}
          />

          <label>Price Per Night (RWF)</label>
          <input
            type="number"
            name="price_per_night"
            value={roomForm.price_per_night}
            onChange={handleRoomFormChange}
            min="0"
            required
          />

          <label>Capacity</label>
          <input
            type="number"
            name="capacity"
            value={roomForm.capacity}
            onChange={handleRoomFormChange}
            min="1"
            required
          />

          <label>Amenities</label>
          <input
            name="amenities"
            value={roomForm.amenities}
            onChange={handleRoomFormChange}
          />

          <label>Status</label>
          <select
            name="status"
            value={roomForm.status}
            onChange={handleRoomFormChange}
          >
            <option value="VACANT">Vacant</option>
            <option value="OCCUPIED">Occupied</option>
            <option value="RESERVED">Reserved</option>
            <option value="DIRTY">Dirty</option>
            <option value="CLEANING">Cleaning</option>
            <option value="OUT_OF_ORDER">Out of Order</option>
            <option value="AVAILABLE">Available (Legacy)</option>
            <option value="MAINTENANCE">Maintenance (Legacy)</option>
          </select>

          <button
            type="submit"
            disabled={
              savingRoom || categoriesLoading || categories.length === 0
            }
          >
            {" "}
            {savingRoom
              ? "Saving..."
              : editingRoom
                ? "Update Room"
                : "Save Room"}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowRoomForm(false);
              setEditingRoom(null);
              setRoomForm(emptyRoomForm);
            }}
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}

export default Rooms;
