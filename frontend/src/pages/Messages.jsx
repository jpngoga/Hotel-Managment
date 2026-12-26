import { useEffect, useState } from "react";
import { apiRequest } from "../services/api";
import { Mail, RefreshCw, CheckCircle, Clock } from "lucide-react";
import "./Messages.css";

function Messages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [updating, setUpdating] = useState(false);

  const fetchMessages = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/contact/messages/inbox/");
      setMessages(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const updateStatus = async (status) => {
    if (!selectedMessage) return;

    setUpdating(true);
    setError("");

    try {
      const updated = await apiRequest(
        `/contact/messages/inbox/${selectedMessage.id}/`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );

      setMessages((previous) =>
        previous.map((message) =>
          message.id === updated.id ? updated : message,
        ),
      );

      setSelectedMessage(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const statusColor = {
    NEW: "orange",
    READ: "blue",
    RESOLVED: "green",
  };

  return (
    <div className="page-content messages-page">
      <div className="messages-header">
        <div>
          <h1>Contact Messages</h1>
          <p>View and manage messages submitted through the public website.</p>
        </div>

        <button
          type="button"
          className="messages-refresh"
          onClick={fetchMessages}
          disabled={loading}
        >
          {" "}
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading messages...</p>
      ) : messages.length === 0 ? (
        <div>
          <Mail size={32} />
          <h3>No messages yet</h3>
          <p>
            Messages submitted through the Contact Us page will appear here.
          </p>
        </div>
      ) : (
        <div className="messages-layout">
          <div className="messages-list">
            {messages.map((message) => (
              <button
                type="button"
                key={message.id}
                onClick={() => setSelectedMessage(message)}
                className={
                  selectedMessage?.id === message.id
                    ? "message-item selected"
                    : "message-item"
                }
              >
                <strong>{message.full_name}</strong>
                <span>{message.subject}</span>
                <small>{new Date(message.created_at).toLocaleString()}</small>
                <span
                  className={`message-status ${statusColor[message.status]}`}
                >
                  {message.status}
                </span>
              </button>
            ))}
          </div>

          <div className="message-detail">
            {selectedMessage ? (
              <>
                <h2>{selectedMessage.subject}</h2>
                <p>
                  <strong>From:</strong> {selectedMessage.full_name}
                </p>
                <p>
                  <strong>Email:</strong>{" "}
                  <a href={`mailto:${selectedMessage.email}`}>
                    {selectedMessage.email}
                  </a>
                </p>
                <p>
                  <strong>Received:</strong>{" "}
                  {new Date(selectedMessage.created_at).toLocaleString()}
                </p>

                <div className="message-body">{selectedMessage.message}</div>

                <p>
                  <strong>Status:</strong> {selectedMessage.status}
                </p>

                <div className="message-actions">
                  <button
                    type="button"
                    onClick={() => updateStatus("READ")}
                    disabled={updating || selectedMessage.status === "READ"}
                  >
                    <Clock size={16} /> Mark as Read
                  </button>

                  <button
                    type="button"
                    onClick={() => updateStatus("RESOLVED")}
                    disabled={updating || selectedMessage.status === "RESOLVED"}
                  >
                    <CheckCircle size={16} /> Resolve
                  </button>

                  <button
                    type="button"
                    onClick={() => updateStatus("NEW")}
                    disabled={updating || selectedMessage.status === "NEW"}
                  >
                    Mark as New
                  </button>
                </div>
              </>
            ) : (
              <p>Select a message to read its details.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Messages;
