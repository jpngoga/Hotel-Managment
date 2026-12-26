import {
  LayoutDashboard,
  BedDouble,
  Layers,
  Tags,
  CalendarDays,
  Users,
  CreditCard,
  UserCog,
  BarChart3,
  Settings,
  Wrench,
  LogOut,
  MessageSquare,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Rooms", icon: BedDouble },
  { name: "Room Categories", icon: Layers },
  { name: "Room Pricing Plans", icon: Tags },
  { name: "Room Maintenance", icon: Wrench },
  { name: "Bookings", icon: CalendarDays },
  { name: "Room Availability", icon: CalendarDays },
  { name: "Customers", icon: Users },
  { name: "Payments", icon: CreditCard },
  { name: "Employees", icon: UserCog },
  { name: "Reports", icon: BarChart3 },
  { name: "Messages", icon: MessageSquare },
];

function Sidebar({ selectedPage, setSelectedPage, onLogout, loggingOut }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <BedDouble size={25} />
        </div>
        <div>
          <h2>GrandStay</h2>
          <span>Hotel Management</span>
        </div>
      </div>

      <div className="menu-heading">MAIN MENU</div>

      <nav>
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.name}
              onClick={() => setSelectedPage(item.name)}
              className={
                selectedPage === item.name ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button type="button" className="nav-link">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <button
          type="button"
          className="nav-link logout-button"
          onClick={onLogout}
          disabled={loggingOut}
        >
          <LogOut size={19} />
          <span>{loggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
