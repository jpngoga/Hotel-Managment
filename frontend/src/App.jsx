import { useEffect, useState } from "react";
import { apiRequest } from "./services/api";
import Login from "./Login";
import DashboardLayout from "./components/DashboardLayout";
import Dashboard from "./pages/Dashboard";
import Rooms from "./pages/Rooms";
import RoomCategories from "./pages/RoomCategories";
import Bookings from "./pages/Bookings";
import RoomAvailability from "./pages/RoomAvailability";
import Customers from "./pages/Customers";
import Employees from "./pages/Employees";
import Payments from "./pages/Payments";
import Reports from "./pages/Reports";
import Messages from "./pages/Messages";
import RoomPricingPlans from "./pages/RoomPricingPlans";
import RoomServiceRecords from "./pages/RoomServiceRecords";

import {
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  Users,
  CreditCard,
  UserCog,
  BarChart3,
  Settings,
  Bell,
  Search,
  LogOut,
  ArrowUpRight,
  Clock,
  CheckCircle,
  Wrench,
} from "lucide-react";

import "./App.css";
import "./dashboard-theme.css";
import "./components/AddRoom.css";

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = sessionStorage.getItem("hotel_user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [loggingOut, setLoggingOut] = useState(false);
  const [selectedPage, setSelectedPage] = useState(
    () => sessionStorage.getItem("hotel_selected_page") || "Dashboard",
  );
  const [dashboardData, setDashboardData] = useState(null);
  const [bookings, setBookings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [bookingsError, setBookingsError] = useState("");

  // Add these new Rooms states below
  const [rooms, setRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(false);
  const [roomsError, setRoomsError] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState("");
  const [roomMessage, setRoomMessage] = useState("");
  const [showRoomForm, setShowRoomForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);

  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [paymentsError, setPaymentsError] = useState("");
  const [paymentSearch, setPaymentSearch] = useState("");

  const [paymentToDelete, setPaymentToDelete] = useState(null);
  const [deletingPayment, setDeletingPayment] = useState(false);
  const [paymentDeleteError, setPaymentDeleteError] = useState("");

  const [employees, setEmployees] = useState([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [employeesError, setEmployeesError] = useState("");
  const [employeeSearch, setEmployeeSearch] = useState("");

  const [reportLoading, setReportLoading] = useState(false);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState("");

  const emptyRoomForm = {
    room_number: "",
    category: "",
    room_type: "SINGLE",
    description: "",
    price_per_night: "",
    capacity: "1",
    amenities: "",
    status: "VACANT",
  };

  const [roomForm, setRoomForm] = useState(emptyRoomForm);
  const [savingRoom, setSavingRoom] = useState(false);

  const emptyEmployeeForm = {
    full_name: "",
    email: "",
    phone: "",
    position: "",
    salary: "",
    hire_date: "",
    employment_status: "ACTIVE",
    address: "",
  };

  const [employeeForm, setEmployeeForm] = useState(emptyEmployeeForm);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [savingEmployee, setSavingEmployee] = useState(false);
  const [employeeMessage, setEmployeeMessage] = useState("");
  const [employeeToChangeStatus, setEmployeeToChangeStatus] = useState(null);

  // Fetch dashboard statistics and bookings
  useEffect(() => {
    if (!user) return;

    let isMounted = true;

    const fetchDashboardData = async () => {
      setLoading(true);
      setDashboardError("");
      setBookingsError("");

      const results = await Promise.allSettled([
        apiRequest("/reports/dashboard/"),
        apiRequest("/bookings/"),
      ]);

      if (!isMounted) return;

      if (results[0].status === "fulfilled") {
        setDashboardData(results[0].value);
      } else {
        setDashboardError(results[0].reason.message);
      }

      if (results[1].status === "fulfilled") {
        const bookingData = results[1].value;

        const bookingList = Array.isArray(bookingData)
          ? bookingData
          : bookingData.results || bookingData.bookings || [];

        setBookings(bookingList);
      } else {
        setBookingsError(results[1].reason.message);
      }

      setLoading(false);
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const fetchBookings = async () => {
    setBookingsError("");

    try {
      const data = await apiRequest("/bookings/");
      const bookingList = Array.isArray(data)
        ? data
        : data.results || data.bookings || [];

      setBookings(bookingList);
    } catch (error) {
      setBookingsError(error.message);
    }
  };

  // Fetch all rooms from Django
  const fetchRooms = async () => {
    setRoomsLoading(true);
    setRoomsError("");

    try {
      const data = await apiRequest("/rooms/");

      const roomList = Array.isArray(data)
        ? data
        : data.results || data.rooms || [];

      setRooms(roomList);
    } catch (error) {
      setRoomsError(error.message);
    } finally {
      setRoomsLoading(false);
    }
  };
  // Fetch room categories from Django
  const fetchCategories = async () => {
    setCategoriesLoading(true);
    setCategoriesError("");

    try {
      const data = await apiRequest("/rooms/categories/");

      const categoryList = Array.isArray(data)
        ? data
        : data.results || data.categories || [];

      setCategories(categoryList);
    } catch (error) {
      setCategoriesError(error.message);
    } finally {
      setCategoriesLoading(false);
    }
  };
  const fetchCustomers = async () => {
    setCustomersLoading(true);
    setCustomersError("");

    try {
      const data = await apiRequest("/customers/");

      const customerList = Array.isArray(data)
        ? data
        : data.results || data.customers || [];

      setCustomers(customerList);
    } catch (error) {
      setCustomersError(error.message);
    } finally {
      setCustomersLoading(false);
    }
  };

  const fetchPayments = async () => {
    setPaymentsLoading(true);
    setPaymentsError("");

    try {
      const data = await apiRequest("/payments/");

      const paymentList = Array.isArray(data)
        ? data
        : data.results || data.payments || [];

      setPayments(paymentList);
    } catch (error) {
      setPaymentsError(error.message);
    } finally {
      setPaymentsLoading(false);
    }
  };

  const fetchEmployees = async () => {
    setEmployeesLoading(true);
    setEmployeesError("");

    try {
      const data = await apiRequest("/employees/");

      const employeeList = Array.isArray(data)
        ? data
        : data.results || data.employees || [];

      setEmployees(employeeList);
    } catch (error) {
      setEmployeesError(error.message);
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fetchReportData = async () => {
    setReportLoading(true);
    setDashboardError("");

    try {
      const data = await apiRequest("/reports/dashboard/");
      setDashboardData(data);
    } catch (error) {
      setDashboardError(error.message);
    } finally {
      setReportLoading(false);
    }
  };

  const fetchAnalyticsData = async (startDate, endDate) => {
    setAnalyticsLoading(true);
    setAnalyticsError("");

    try {
      const params = new URLSearchParams({
        start_date: startDate,
        end_date: endDate,
      });

      const data = await apiRequest(`/reports/analytics/?${params.toString()}`);

      setAnalyticsData(data);
    } catch (error) {
      setAnalyticsError(error.message);
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const openAddEmployeeForm = () => {
    setEditingEmployee(null);
    setEmployeeForm(emptyEmployeeForm);
    setEmployeeMessage("");
    setEmployeesError("");
    setShowEmployeeForm(true);
  };
  const openEditEmployeeForm = (employee) => {
    setEditingEmployee(employee);
    setEmployeeForm({
      full_name: employee.full_name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      position: employee.position || "",
      salary: employee.salary ?? "",
      hire_date: employee.hire_date || "",
      employment_status: employee.employment_status || "ACTIVE",
      address: employee.address || "",
    });
    setEmployeeMessage("");
    setEmployeesError("");
    setShowEmployeeForm(true);
  };

  const handleEmployeeFormChange = (e) => {
    const { name, value } = e.target;

    setEmployeeForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleEmployeeSubmit = async (e) => {
    e.preventDefault();

    setSavingEmployee(true);
    setEmployeesError("");
    setEmployeeMessage("");

    try {
      const employeeData = {
        ...employeeForm,
        salary: Number(employeeForm.salary),
      };

      if (editingEmployee) {
        await apiRequest(`/employees/${editingEmployee.id}/`, {
          method: "PATCH",
          body: JSON.stringify(employeeData),
        });

        setEmployeeMessage("Employee updated successfully!");
      } else {
        await apiRequest("/employees/", {
          method: "POST",
          body: JSON.stringify(employeeData),
        });

        setEmployeeMessage("Employee added successfully!");
      }

      setEmployeeForm(emptyEmployeeForm);
      setEditingEmployee(null);
      setShowEmployeeForm(false);

      await fetchEmployees();
    } catch (error) {
      setEmployeesError(error.message);
    } finally {
      setSavingEmployee(false);
    }
  };
  const handleEmployeeStatusChange = (employee) => {
    setEmployeeToChangeStatus(employee);
  };
  const confirmEmployeeStatusChange = async () => {
    if (!employeeToChangeStatus) return;

    const employee = employeeToChangeStatus;
    const isInactive = employee.employment_status === "INACTIVE";

    setEmployeesError("");
    setEmployeeMessage("");

    try {
      await apiRequest(`/employees/${employee.id}/`, {
        method: "PATCH",
        body: JSON.stringify({
          employment_status: isInactive ? "ACTIVE" : "INACTIVE",
        }),
      });

      setEmployeeMessage(
        isInactive
          ? "Employee reactivated successfully!"
          : "Employee deactivated successfully!",
      );

      setEmployeeToChangeStatus(null);
      await fetchEmployees();
    } catch (error) {
      setEmployeesError(error.message);
    }
  };
  useEffect(() => {
    if (user && selectedPage === "Reports") {
      fetchReportData();
    }
  }, [user, selectedPage]);

  useEffect(() => {
    if (user && selectedPage === "Employees") {
      fetchEmployees();
    }
  }, [user, selectedPage]);

  useEffect(() => {
    if (!user || selectedPage !== "Payments") {
      return;
    }

    fetchPayments();

    const refreshInterval = setInterval(() => {
      fetchPayments();
    }, 30000);

    return () => clearInterval(refreshInterval);
  }, [user, selectedPage]);

  useEffect(() => {
    if (user?.is_staff && ["Customers", "Bookings"].includes(selectedPage)) {
      fetchCustomers();
    }
  }, [user, selectedPage]);

  // Automatically load rooms when Rooms page opens
  useEffect(() => {
    if (
      user &&
      ["Rooms", "Room Availability", "Bookings"].includes(selectedPage)
    ) {
      fetchRooms();
    }

    if (user && selectedPage === "Rooms") {
      fetchCategories();
    }

    if (user && selectedPage === "Room Categories") {
      fetchCategories();
    }
  }, [user, selectedPage]);

  useEffect(() => {
    sessionStorage.setItem("hotel_selected_page", selectedPage);
  }, [selectedPage]);

  // Open form to add a room
  const openAddRoomForm = () => {
    setEditingRoom(null);
    setRoomForm(emptyRoomForm);
    setRoomMessage("");
    setShowRoomForm(true);
  };

  // Open form to edit a room
  const openEditRoomForm = (room) => {
    setEditingRoom(room);

    setRoomForm({
      room_number: room.room_number || "",
      category: String(room.category || ""),
      room_type: room.room_type || "SINGLE",
      description: room.description || "",
      price_per_night: room.price_per_night || "",
      capacity: String(room.capacity || 1),
      amenities: room.amenities || "",
      status: room.status || "AVAILABLE",
    });

    setRoomMessage("");
    setShowRoomForm(true);
  };

  // Handle changes in the room form
  const handleRoomFormChange = (event) => {
    const { name, value } = event.target;

    setRoomForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "category"
        ? {
            room_type:
              categories.find((category) => String(category.id) === value)
                ?.code || previous.room_type,
          }
        : {}),
    }));
  };

  // Add or update a room
  const handleRoomSubmit = async (event) => {
    event.preventDefault();

    setSavingRoom(true);
    setRoomMessage("");
    setRoomsError("");

    const roomData = {
      ...roomForm,
      category: Number(roomForm.category),
      price_per_night: Number(roomForm.price_per_night),
      capacity: Number(roomForm.capacity),
    };

    try {
      if (editingRoom) {
        await apiRequest(`/rooms/${editingRoom.id}/`, {
          method: "PATCH",
          body: JSON.stringify(roomData),
        });

        setRoomMessage("Room updated successfully.");
      } else {
        await apiRequest("/rooms/", {
          method: "POST",
          body: JSON.stringify(roomData),
        });

        setRoomMessage("Room added successfully.");
      }

      setShowRoomForm(false);
      setEditingRoom(null);
      setRoomForm(emptyRoomForm);

      await fetchRooms();
    } catch (error) {
      setRoomMessage(error.message);
    } finally {
      setSavingRoom(false);
    }
  };

  // Delete a room
  const handleDeleteRoom = async (room) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete room ${room.room_number}?`,
    );

    if (!confirmed) return;

    setRoomMessage("");

    try {
      await apiRequest(`/rooms/${room.id}/`, {
        method: "DELETE",
      });

      setRoomMessage("Room deleted successfully.");

      await fetchRooms();
    } catch (error) {
      setRoomMessage(error.message);
    }
  };

  // Delete a payment (ADMIN only)
  // Open the payment deletion confirmation modal (ADMIN only)
  const handleDeletePayment = (paymentId) => {
    setPaymentDeleteError("");
    setPaymentToDelete(paymentId);
  };

  // Confirm and delete the selected payment
  const confirmDeletePayment = async () => {
    if (!paymentToDelete) return;

    setDeletingPayment(true);
    setPaymentDeleteError("");

    try {
      await apiRequest(`/payments/${paymentToDelete}/`, {
        method: "DELETE",
      });

      await fetchPayments();
      setPaymentToDelete(null);
    } catch (error) {
      setPaymentDeleteError(error.message);
    } finally {
      setDeletingPayment(false);
    }
  };

  // Handle user logout
  const handleLogout = async () => {
    setLoggingOut(true);

    try {
      await apiRequest("/accounts/logout/", {
        method: "POST",
      });
    } catch (error) {
      console.error("Logout request failed:", error);
    } finally {
      sessionStorage.removeItem("hotel_token");
      sessionStorage.removeItem("hotel_user");
      sessionStorage.removeItem("hotel_selected_page");
      setSelectedPage("Dashboard");

      setUser(null);
      setLoggingOut(false);
    }
  };

  // Show login page if nobody is logged in
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Format currency
  const formatCurrency = (amount) => {
    return Number(amount || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  // Dashboard statistics
  const stats = [
    {
      title: "Total Rooms",
      value: dashboardData?.total_rooms ?? 0,
      change: "Registered hotel rooms",
      icon: BedDouble,
      color: "blue",
    },
    {
      title: "Total Bookings",
      value: dashboardData?.total_bookings ?? 0,
      change: "All reservations",
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "Customers",
      value: dashboardData?.total_customers ?? 0,
      change: "Registered customers",
      icon: Users,
      color: "green",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardData?.total_revenue),
      change: "Completed payments",
      icon: CreditCard,
      color: "orange",
    },
  ];

  const navigation = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Rooms", icon: BedDouble },
    { name: "Bookings", icon: CalendarDays },
    { name: "Room Availability", icon: CalendarDays },
    { name: "Customers", icon: Users },
    { name: "Payments", icon: CreditCard },
    { name: "Employees", icon: UserCog },
    { name: "Reports", icon: BarChart3 },
    { name: "Room Maintenance", icon: Wrench },
  ];

  const availableRooms = dashboardData?.available_rooms ?? 0;
  const totalRooms = dashboardData?.total_rooms ?? 0;
  const maintenanceRooms = Math.max(totalRooms - availableRooms, 0);

  const availablePercentage =
    totalRooms > 0 ? (availableRooms / totalRooms) * 100 : 0;

  const maintenancePercentage =
    totalRooms > 0 ? (maintenanceRooms / totalRooms) * 100 : 0;

  // Get a readable customer label
  const getCustomerName = (customer) => {
    if (!customer) return "Unknown Customer";

    if (typeof customer === "object") {
      return (
        customer.username ||
        customer.full_name ||
        customer.name ||
        `Customer #${customer.id || ""}`
      );
    }

    return `Customer #${customer}`;
  };

  // Get a readable room label
  const getRoomName = (room) => {
    if (!room) return "Unknown Room";

    if (typeof room === "object") {
      return room.room_number
        ? `Room ${room.room_number}`
        : `Room #${room.id || ""}`;
    }

    return `Room #${room}`;
  };

  const currentMonth = new Date().toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const pageComponents = {
    Dashboard: (
      <Dashboard
        dashboardData={dashboardData}
        bookings={bookings}
        bookingsError={bookingsError}
        dashboardError={dashboardError}
        loading={loading}
        setSelectedPage={setSelectedPage}
        getCustomerName={getCustomerName}
        getRoomName={getRoomName}
      />
    ),

    Rooms: (
      <Rooms
        rooms={rooms}
        categories={categories}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        roomsLoading={roomsLoading}
        roomsError={roomsError}
        roomMessage={roomMessage}
        showRoomForm={showRoomForm}
        setShowRoomForm={setShowRoomForm}
        roomForm={roomForm}
        setRoomForm={setRoomForm}
        editingRoom={editingRoom}
        setEditingRoom={setEditingRoom}
        savingRoom={savingRoom}
        openAddRoomForm={openAddRoomForm}
        openEditRoomForm={openEditRoomForm}
        handleRoomFormChange={handleRoomFormChange}
        handleRoomSubmit={handleRoomSubmit}
        handleDeleteRoom={handleDeleteRoom}
        emptyRoomForm={emptyRoomForm}
      />
    ),
    "Room Categories": (
      <RoomCategories
        categories={categories}
        categoriesLoading={categoriesLoading}
        categoriesError={categoriesError}
        fetchCategories={fetchCategories}
      />
    ),
    "Room Pricing Plans": <RoomPricingPlans />,
    "Room Maintenance": <RoomServiceRecords />,
    Bookings: (
      <Bookings
        bookings={bookings}
        bookingsError={bookingsError}
        getCustomerName={getCustomerName}
        getRoomName={getRoomName}
        rooms={rooms}
        fetchBookings={fetchBookings}
        customers={customers}
        customersLoading={customersLoading}
        customersError={customersError}
        isStaff={user?.is_staff}
      />
    ),
    "Room Availability": (
      <RoomAvailability
        rooms={rooms}
        bookings={bookings}
        roomsLoading={roomsLoading}
        roomsError={roomsError}
        bookingsError={bookingsError}
      />
    ),

    Customers: (
      <Customers
        customers={customers}
        customersLoading={customersLoading}
        customersError={customersError}
        customerSearch={customerSearch}
        setCustomerSearch={setCustomerSearch}
      />
    ),

    Employees: (
      <Employees
        employees={employees}
        employeesLoading={employeesLoading}
        editingEmployee={editingEmployee}
        employeesError={employeesError}
        employeeSearch={employeeSearch}
        setEmployeeSearch={setEmployeeSearch}
        employeeMessage={employeeMessage}
        showEmployeeForm={showEmployeeForm}
        setShowEmployeeForm={setShowEmployeeForm}
        employeeForm={employeeForm}
        setEmployeeForm={setEmployeeForm}
        savingEmployee={savingEmployee}
        openAddEmployeeForm={openAddEmployeeForm}
        openEditEmployeeForm={openEditEmployeeForm}
        setEditingEmployee={setEditingEmployee}
        handleEmployeeSubmit={handleEmployeeSubmit}
        handleEmployeeStatusChange={handleEmployeeStatusChange}
        handleEmployeeFormChange={handleEmployeeFormChange}
        emptyEmployeeForm={emptyEmployeeForm}
        employeeToChangeStatus={employeeToChangeStatus}
        setEmployeeToChangeStatus={setEmployeeToChangeStatus}
        confirmEmployeeStatusChange={confirmEmployeeStatusChange}
      />
    ),

    Payments: (
      <Payments
        payments={payments}
        paymentsLoading={paymentsLoading}
        paymentsError={paymentsError}
        paymentSearch={paymentSearch}
        setPaymentSearch={setPaymentSearch}
        onRefresh={fetchPayments}
        userRole={user?.role}
        onDeletePayment={handleDeletePayment}
        onConfirmDeletePayment={confirmDeletePayment}
        paymentToDelete={paymentToDelete}
        deletingPayment={deletingPayment}
        paymentDeleteError={paymentDeleteError}
        onCancelDeletePayment={() => {
          setPaymentToDelete(null);
          setPaymentDeleteError("");
        }}
      />
    ),

    Reports: (
      <Reports
        dashboardData={dashboardData}
        reportLoading={reportLoading}
        dashboardError={dashboardError}
        fetchReportData={fetchReportData}
        analyticsData={analyticsData}
        analyticsLoading={analyticsLoading}
        analyticsError={analyticsError}
        fetchAnalyticsData={fetchAnalyticsData}
      />
    ),
    Messages: <Messages />,
  };

  return (
    <DashboardLayout
      selectedPage={selectedPage}
      setSelectedPage={setSelectedPage}
      user={user}
      onLogout={handleLogout}
      loggingOut={loggingOut}
    >
      {pageComponents[selectedPage] || (
        <div className="page-content">
          <p>Page not found.</p>
        </div>
      )}
    </DashboardLayout>
  );
}

export default App;
