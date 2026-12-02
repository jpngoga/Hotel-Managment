
function Rooms({
  rooms,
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
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Room Management</h2>
          <p>Manage your hotel's rooms and availability.</p>
        </div>

        <button onClick={openAddRoomForm}>
          + Add Room
        </button>
      </div>

      {roomsLoading && <p>Loading rooms...</p>}

      {roomsError && (
        <p className="error-message">{roomsError}</p>
      )}

      {roomMessage && (
        <p className="success-message">{roomMessage}</p>
      )}

      {!roomsLoading && !roomsError && rooms.length === 0 && (
        <p>No rooms found. Add your first room.</p>
      )}

      {rooms.length > 0 && (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Room Number</th>
                <th>Room Type</th>
                <th>Price / Night</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {rooms.map((room) => (
                <tr key={room.id}>
                  <td>{room.room_number}</td>
                  <td>{room.room_type}</td>
                  <td>
                    RWF {Number(room.price_per_night).toLocaleString()}
                  </td>
                  <td>{room.capacity}</td>
                  <td>{room.status}</td>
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

          <label>Room Type</label>
          <select
            name="room_type"
            value={roomForm.room_type}
            onChange={handleRoomFormChange}
          >
            <option value="SINGLE">Single</option>
            <option value="DOUBLE">Double</option>
            <option value="DELUXE">Deluxe</option>
            <option value="SUITE">Suite</option>
          </select>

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
            <option value="AVAILABLE">Available</option>
            <option value="MAINTENANCE">Maintenance</option>
          </select>

          <button type="submit" disabled={savingRoom}>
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
