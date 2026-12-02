
import {
  Search,
  Bell,
} from "lucide-react";
import Sidebar from "./Sidebar";

function DashboardLayout({
  children,
  selectedPage,
  setSelectedPage,
  user,
  onLogout,
  loggingOut,
}) {
  return (
    <div className="dashboard">
      <Sidebar
        selectedPage={selectedPage}
        setSelectedPage={setSelectedPage}
        onLogout={onLogout}
        loggingOut={loggingOut}
      />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{selectedPage}</h1>
            <p>
              {selectedPage === "Dashboard"
                ? "Welcome back! Here's what's happening at your hotel."
                : "GrandStay Hotel Management System"}
            </p>
          </div>

          <div className="topbar-actions">
            <button type="button" className="icon-button">
              <Search size={20} />
            </button>

            <button type="button" className="icon-button">
              <Bell size={20} />
            </button>

            <div className="profile">
              <div className="avatar">
                {user?.username?.charAt(0).toUpperCase() || "A"}
              </div>

              <div>
                <strong>{user?.username || "Administrator"}</strong>
                <span>{user?.role || "Hotel Admin"}</span>
              </div>
            </div>
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;
