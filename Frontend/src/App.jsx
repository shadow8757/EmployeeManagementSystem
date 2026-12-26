
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  UserPlus,
  Search,
  Building2,
  Edit,
  Trash2,
  X,
  RefreshCw,
  LayoutDashboard,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  Menu,
  Mail,
  Phone,
  CalendarDays,
  Wallet,
} from "lucide-react";

import API from "./services/api";
import "./index.css";

const emptyForm = {
  fullName: "",
  email: "",
  phone: "",
  department: "",
  salary: "",
  joiningDate: "",
};

const departments = [
  "IT",
  "HR",
  "Finance",
  "Marketing",
  "Sales",
  "Operations",
];

function App() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const [search, setSearch] = useState("");
  const [activeSection, setActiveSection] = useState("Dashboard");
  const [showForm, setShowForm] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [formErrors, setFormErrors] = useState({});

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  // Fetch employees from backend
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/Employees");
      setEmployees(response.data);
    } catch (err) {
      setError("Unable to load employees. Check backend connection.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Search employees
  const filteredEmployees = useMemo(() => {
    const value = search.trim().toLowerCase();

    return employees.filter((employee) =>
      employee.fullName?.toLowerCase().includes(value) ||
      employee.email?.toLowerCase().includes(value) ||
      employee.department?.toLowerCase().includes(value) ||
      employee.phone?.toLowerCase().includes(value)
    );
  }, [employees, search]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredEmployees.length / pageSize)
  );

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // Department statistics
  const departmentStats = useMemo(() => {
    const counts = {};

    employees.forEach((employee) => {
      const department = employee.department || "Other";
      counts[department] = (counts[department] || 0) + 1;
    });

    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [employees]);

  const totalSalary = employees.reduce(
    (total, employee) => total + Number(employee.salary || 0),
    0
  );

  // Input change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // Open Add form
  const openAddForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setFormErrors({});
    setShowForm(true);
    setMessage("");
    setError("");
  };

  // Open Edit form
  const openEditForm = (employee) => {
    setFormData({
      fullName: employee.fullName || "",
      email: employee.email || "",
      phone: employee.phone || "",
      department: employee.department || "",
      salary: employee.salary ?? "",
      joiningDate: employee.joiningDate
        ? employee.joiningDate.substring(0, 10)
        : "",
    });

    setEditingId(employee.id);
    setFormErrors({});
    setShowForm(true);
    setMessage("");
    setError("");
  };

  // Form validation
  const validateForm = () => {
    const errors = {};

    if (!formData.fullName.trim()) {
      errors.fullName = "Full name is required.";
    } else if (formData.fullName.trim().length < 2) {
      errors.fullName = "Name must contain at least 2 characters.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.email.trim()) {
      errors.email = "Email is required.";
    } else if (!emailPattern.test(formData.email)) {
      errors.email = "Enter a valid email address.";
    }

    const phoneDigits = formData.phone.replace(/[\s-]/g, "");

    if (!/^\+?[0-9]{10,15}$/.test(phoneDigits)) {
      errors.phone = "Enter a valid phone number (10–15 digits).";
    }

    if (!formData.department) {
      errors.department = "Please select a department.";
    }

    if (formData.salary === "" || Number(formData.salary) <= 0) {
      errors.salary = "Salary must be greater than zero.";
    }

    if (!formData.joiningDate) {
      errors.joiningDate = "Joining date is required.";
    } else if (
      new Date(formData.joiningDate + "T00:00:00") >
      new Date(new Date().toDateString())
    ) {
      errors.joiningDate = "Joining date cannot be in the future.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // Add or Update employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError("");
      setMessage("");

      const employeeData = {
        ...formData,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        salary: Number(formData.salary),
        joiningDate: `${formData.joiningDate}T00:00:00Z`,
      };

      if (editingId !== null) {
        await API.put(`/Employees/${editingId}`, employeeData);
        setMessage("Employee updated successfully!");
      } else {
        await API.post("/Employees", employeeData);
        setMessage("Employee added successfully!");
      }

      setShowForm(false);
      setFormData(emptyForm);
      setEditingId(null);
      setFormErrors({});
      setCurrentPage(1);

      await fetchEmployees();
    } catch (err) {
      const serverMessage = err.response?.data?.title;
      setError(serverMessage || "Unable to save employee. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Delete employee
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");
      setMessage("");

      await API.delete(`/Employees/${id}`);

      setMessage("Employee deleted successfully!");
      await fetchEmployees();
    } catch (err) {
      setError("Unable to delete employee.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const changeSection = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setSearch("");
    setMessage("");
    setError("");
  };

  const formatSalary = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  return (
    <div className="main-layout">

      {/* Mobile menu */}
      <button
        className="mobile-menu"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        <Menu size={22} />
      </button>

      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-icon">
            <BriefcaseBusiness size={23} />
          </div>
          <h2>EMS</h2>
        </div>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${
              activeSection === "Dashboard" ? "active" : ""
            }`}
            onClick={() => changeSection("Dashboard")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            className={`nav-item ${
              activeSection === "Employees" ? "active" : ""
            }`}
            onClick={() => changeSection("Employees")}
          >
            <Users size={19} />
            Employees
          </button>

          <button
            className={`nav-item ${
              activeSection === "Departments" ? "active" : ""
            }`}
            onClick={() => changeSection("Departments")}
          >
            <Building2 size={19} />
            Departments
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="profile-avatar">A</div>
          <div>
            <strong>Admin</strong>
            <p>Administrator</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="top-header">
          <div>
            <h1>{activeSection}</h1>
            <p>
              {activeSection === "Dashboard"
                ? "Welcome back! Here's your employee overview."
                : activeSection === "Employees"
                  ? "Manage and update your employee records."
                  : "View employee distribution by department."}
            </p>
          </div>

          <button className="add-button" onClick={openAddForm}>
            <UserPlus size={18} />
            Add Employee
          </button>
        </header>

        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        {/* Dashboard Statistics */}
        {activeSection === "Dashboard" && (
          <>
            <section className="dashboard-cards">
              <div className="dashboard-card">
                <div className="card-icon blue">
                  <Users size={25} />
                </div>
                <div>
                  <p>Total Employees</p>
                  <h2>{employees.length}</h2>
                </div>
              </div>

              <div className="dashboard-card">
                <div className="card-icon purple">
                  <Building2 size={25} />
                </div>
                <div>
                  <p>Total Departments</p>
                  <h2>{departmentStats.length}</h2>
                </div>
              </div>

              <div className="dashboard-card">
                <div className="card-icon green">
                  <Wallet size={25} />
                </div>
                <div>
                  <p>Total Salary</p>
                  <h2>{formatSalary(totalSalary)}</h2>
                </div>
              </div>
            </section>

            <section className="employee-section department-section">
              <div className="section-title">
                <div>
                  <h2>Department Overview</h2>
                  <p>Employee distribution by department</p>
                </div>
              </div>

              {departmentStats.length === 0 ? (
                <p className="empty-message">No department data available.</p>
              ) : (
                <div className="department-grid">
                  {departmentStats.map(([department, count]) => (
                    <div className="department-card" key={department}>
                      <div className="department-card-icon">
                        <Building2 size={22} />
                      </div>
                      <div>
                        <h3>{department}</h3>
                        <p>{count} employee{count !== 1 ? "s" : ""}</p>
                      </div>
                      <strong>{Math.round((count / employees.length) * 100)}%</strong>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Department Page */}
        {activeSection === "Departments" && (
          <section className="employee-section">
            <div className="section-title">
              <div>
                <h2>All Departments</h2>
                <p>Employee count in each department</p>
              </div>
            </div>

            {departmentStats.length === 0 ? (
              <p className="empty-message">No departments found.</p>
            ) : (
              <div className="department-grid">
                {departmentStats.map(([department, count]) => (
                  <div className="department-card" key={department}>
                    <div className="department-card-icon">
                      <Building2 size={22} />
                    </div>
                    <div>
                      <h3>{department}</h3>
                      <p>{count} employee{count !== 1 ? "s" : ""}</p>
                    </div>
                    <strong>{Math.round((count / employees.length) * 100)}%</strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Employees Page */}
        {(activeSection === "Employees" || activeSection === "Dashboard") && (
          <section className="employee-section">

            <div className="employee-heading">
              <div>
                <h2>
                  {activeSection === "Dashboard"
                    ? "Recent Employees"
                    : "All Employees"}
                </h2>
                <p>Manage your employee records</p>
              </div>

              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search employees..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Employee</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Salary</th>
                    <th>Joining Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {loading && employees.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty-message">
                        Loading employees...
                      </td>
                    </tr>
                  ) : paginatedEmployees.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="empty-message">
                        No employees found.
                      </td>
                    </tr>
                  ) : (
                    paginatedEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td>#{employee.id}</td>
                        <td><strong>{employee.fullName}</strong></td>
                        <td>
                          <span className="table-detail">
                            <Mail size={14} />
                            {employee.email}
                          </span>
                        </td>
                        <td>
                          <span className="table-detail">
                            <Phone size={14} />
                            {employee.phone}
                          </span>
                        </td>
                        <td>
                          <span className="department-badge">
                            {employee.department}
                          </span>
                        </td>
                        <td>{formatSalary(employee.salary)}</td>
                        <td>
                          <span className="table-detail">
                            <CalendarDays size={14} />
                            {employee.joiningDate
                              ? new Date(employee.joiningDate).toLocaleDateString("en-IN")
                              : "-"}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className="edit-button"
                              onClick={() => openEditForm(employee)}
                              title="Edit employee"
                            >
                              <Edit size={17} />
                            </button>

                            <button
                              className="delete-button"
                              onClick={() => handleDelete(employee.id)}
                              title="Delete employee"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="pagination">
              <div className="pagination-info">
                Showing{" "}
                {filteredEmployees.length === 0
                  ? 0
                  : (currentPage - 1) * pageSize + 1}
                {" "}to{" "}
                {Math.min(currentPage * pageSize, filteredEmployees.length)}
                {" "}of {filteredEmployees.length} employees
              </div>

              <div className="pagination-controls">
                <label htmlFor="pageSize">Rows:</label>

                <select
                  id="pageSize"
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>

                <button
                  className="page-button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="page-number">
                  {currentPage} / {totalPages}
                </span>

                <button
                  className="page-button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <button className="refresh-button" onClick={fetchEmployees}>
              <RefreshCw size={16} />
              Refresh Employees
            </button>

          </section>
        )}
      </main>

      {/* Add / Edit Employee Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="employee-modal">

            <div className="modal-header">
              <div>
                <h2>{editingId !== null ? "Edit Employee" : "Add Employee"}</h2>
                <p>Enter employee details below</p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
                type="button"
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">

                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter full name"
                  />
                  {formErrors.fullName && (
                    <small className="field-error">{formErrors.fullName}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email"
                  />
                  {formErrors.email && (
                    <small className="field-error">{formErrors.email}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Phone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                  />
                  {formErrors.phone && (
                    <small className="field-error">{formErrors.phone}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Department</label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="">Select Department</option>
                    {departments.map((department) => (
                      <option key={department} value={department}>
                        {department}
                      </option>
                    ))}
                  </select>
                  {formErrors.department && (
                    <small className="field-error">{formErrors.department}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Salary (₹)</label>
                  <input
                    type="number"
                    name="salary"
                    min="1"
                    value={formData.salary}
                    onChange={handleChange}
                    placeholder="Enter salary"
                  />
                  {formErrors.salary && (
                    <small className="field-error">{formErrors.salary}</small>
                  )}
                </div>

                <div className="form-group">
                  <label>Joining Date</label>
                  <input
                    type="date"
                    name="joiningDate"
                    value={formData.joiningDate}
                    onChange={handleChange}
                  />
                  {formErrors.joiningDate && (
                    <small className="field-error">{formErrors.joiningDate}</small>
                  )}
                </div>

              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-button"
                  disabled={loading}
                >
                  {loading
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Employee"
                      : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
