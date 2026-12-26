import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Rooms from "./pages/public/Rooms";
import RoomDetails from "./pages/public/RoomDetails";
import App from "./App";
import Login from "./Login";
import Home from "./pages/public/Home";
import Register from "./pages/public/Register";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import BookRoom from "./pages/customer/BookRoom";
import About from "./pages/public/About";
import Contact from "./pages/public/Contact";

function getStoredUser() {
  try {
    const savedUser = sessionStorage.getItem("hotel_user");
    return savedUser ? JSON.parse(savedUser) : null;
  } catch {
    return null;
  }
}

function RoleRoute({ allowedRoles, children }) {
  const user = getStoredUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = (user) => {
    if (user.role === "CUSTOMER") {
      navigate("/my-account");
    } else if (["ADMIN", "RECEPTIONIST"].includes(user.role)) {
      navigate("/staff");
    } else {
      navigate("/");
    }
  };

  return <Login onLogin={handleLogin} />;
}

function CustomerAccount() {
  return <CustomerDashboard />;
}

function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<Register />} />

      <Route path="/rooms" element={<Rooms />} />
      <Route path="/rooms/:id" element={<RoomDetails />} />

      <Route
        path="/staff/*"
        element={
          <RoleRoute allowedRoles={["ADMIN", "RECEPTIONIST"]}>
            <App />
          </RoleRoute>
        }
      />

      <Route
        path="/my-account"
        element={
          <RoleRoute allowedRoles={["CUSTOMER"]}>
            <CustomerAccount />
          </RoleRoute>
        }
      />
      <Route
        path="/book-room/:id"
        element={
          <RoleRoute allowedRoles={["CUSTOMER"]}>
            <BookRoom />
          </RoleRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRouter;
