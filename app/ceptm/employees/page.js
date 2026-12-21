
"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

const API_URL =
  process.env.NEXT_PUBLIC_CEPTM_API_URL || "http://localhost:8080";

const emptyForm = {
  id: "",
  name: "",
  age: "",
  email: "",
  salary: "",
};

async function readResponse(response) {
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [formData, setFormData] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // GET: Fetch employees
  const fetchEmployees = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/v1/employees`);
      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(result.message || "Unable to fetch employees");
      }

      if (!Array.isArray(result.data)) {
        throw new Error("Unexpected employee API response");
      }

      setEmployees(result.data);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
      setError(err.message || "Unable to connect to the backend");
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

    if (!value) return employees;

    return employees.filter((employee) =>
      [
        employee.id,
        employee.name,
        employee.email,
      ].some((field) =>
        String(field ?? "").toLowerCase().includes(value)
      )
    );
  }, [employees, search]);

  // Dashboard calculations
  const totalEmployees = employees.length;

  const averageAge = totalEmployees
    ? (
        employees.reduce(
          (total, employee) => total + Number(employee.age || 0),
          0
        ) / totalEmployees
      ).toFixed(1)
    : "0";

  const averageSalary = totalEmployees
    ? (
        employees.reduce(
          (total, employee) => total + Number(employee.salary || 0),
          0
        ) / totalEmployees
      ).toFixed(0)
    : "0";

  // Open Add Employee form
  const handleAdd = () => {
    setEditingEmployee(null);
    setFormData(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Open Edit Employee form
  const handleEdit = (employee) => {
    setEditingEmployee(employee);

    setFormData({
      id: employee.id,
      name: employee.name,
      age: employee.age,
      email: employee.email,
      salary: employee.salary,
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // POST and PUT: Save employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const isEditing = editingEmployee !== null;

      const payload = {
        name: formData.name.trim(),
        age: Number(formData.age),
        email: formData.email.trim(),
        salary: Number(formData.salary),
      };

      const url = isEditing
        ? `${API_URL}/v1/employees/${editingEmployee.id}`
        : `${API_URL}/v1/employees`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isEditing
            ? payload
            : {
                id: Number(formData.id),
                ...payload,
              }
        ),
      });

      const result = await readResponse(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to save employee"
        );
      }

      setMessage(
        isEditing
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );

      setShowForm(false);
      setEditingEmployee(null);
      setFormData(emptyForm);

      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // DELETE: Remove employee
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete employee ID ${id}?`
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/v1/employees/${id}`,
        {
          method: "DELETE",
        }
      );

      const result = await readResponse(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to delete employee"
        );
      }

      setMessage("Employee deleted successfully!");
      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Unable to delete employee");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingEmployee(null);
    setFormData(emptyForm);
  };

  return (
    <div className={styles.container}>

      {/* SIDEBAR */}
      <aside className={styles.sidebar}>
        <div className={styles.brandSection}>
          <img
            src="/images/indiapostlogo.png"
            alt="India Post Logo"
            className={styles.indiaPostLogo}
          />

          <h1 className={styles.brandName}>
            <span>CEPT</span>
            <strong>M</strong>
          </h1>

          <p className={styles.brandSubtitle}>
            Employee Management
          </p>
        </div>

        <nav className={styles.navigation}>
        <Link
            href="/ceptm/employees"
            className={`${styles.navItem} ${styles.active}`}
        >
            <span>👥</span>
            Employees
        </Link>

        <button
            className={styles.navItem}
            onClick={handleAdd}
        >
            <span>➕</span>
            Add Employee
        </button>

        <Link
            href="/ceptm/eligibility"
            className={styles.navItem}
        >
            <span>📋</span>
            Check Eligibility
        </Link>
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.sidebarDot}></span>
          <div>
            <strong>Backend Status</strong>
            <p>{apiConnected ? "Connected" : "Disconnected"}</p>
            <small>localhost:8080</small>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className={styles.mainContent}>

        {/* TOP HEADER */}
        <header className={styles.topHeader}>
          <div>
            <p className={styles.headerEyebrow}>
              CEPTM / Employee Management
            </p>
            <h2>Employee Dashboard</h2>
          </div>

          <div
            className={`${styles.apiStatus} ${
              apiConnected ? styles.connected : styles.disconnected
            }`}
          >
            <span></span>
            {apiConnected ? "API Connected" : "API Disconnected"}
          </div>
        </header>

        <section className={styles.contentArea}>

          {/* PAGE TITLE */}
          <div className={styles.pageHeading}>
            <div>
              <h2>Employees</h2>
              <p>Manage and monitor your employee records.</p>
            </div>

            <button
              className={styles.refreshButton}
              onClick={fetchEmployees}
              disabled={loading}
            >
              ↻ Refresh
            </button>
          </div>

          {/* MESSAGES */}
          {message && (
            <div className={styles.successMessage}>
              ✓ {message}
              <button onClick={() => setMessage("")}>×</button>
            </div>
          )}

          {error && (
            <div className={styles.errorMessage}>
              ⚠ {error}
              <button onClick={() => setError("")}>×</button>
            </div>
          )}

          {/* SUMMARY CARDS */}
          <div className={styles.statsGrid}>
            <div className={`${styles.statCard} ${styles.statRed}`}>
              <div className={styles.statIcon}>👥</div>
              <div>
                <p>Total Employees</p>
                <h3>{totalEmployees}</h3>
              </div>
            </div>

            <div className={`${styles.statCard} ${styles.statBlue}`}>
              <div className={styles.statIcon}>📅</div>
              <div>
                <p>Average Age</p>
                <h3>{averageAge}</h3>
              </div>
            </div>
           

            <div className={`${styles.statCard} ${styles.statGreen}`}>
              <div className={styles.statIcon}>₹</div>
              <div>
                <p>Average Salary</p>
                <h3>
                  ₹{Number(averageSalary).toLocaleString("en-IN")}
                </h3>
              </div>
            </div>
          </div>

          {/* EMPLOYEE TABLE */}
          <section className={styles.employeePanel}>

            <div className={styles.panelHeader}>
              <div>
                <h3>Employee List</h3>
                <p>
                  Showing {filteredEmployees.length} of {totalEmployees} employees
                </p>
              </div>

              <button
                className={styles.addButton}
                onClick={handleAdd}
              >
                + Add Employee
              </button>
            </div>

            <div className={styles.toolbar}>
              <div className={styles.searchBox}>
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search by ID, name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button onClick={() => setSearch("")}>
                    ×
                  </button>
                )}
              </div>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.employeeTable}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>EMPLOYEE NAME</th>
                    <th>AGE</th>
                    <th>EMAIL ADDRESS</th>
                    <th>SALARY</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="6" className={styles.emptyState}>
                        Loading employees...
                      </td>
                    </tr>
                  ) : filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan="6" className={styles.emptyState}>
                        {error
                          ? "Unable to load employees."
                          : "No employees found."}
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((employee) => (
                      <tr key={employee.id}>
                        <td>
                          <span className={styles.employeeId}>
                            #{employee.id}
                          </span>
                        </td>

                        <td>
                          <div className={styles.employeeName}>
                            <div className={styles.avatar}>
                              {employee.name?.charAt(0)?.toUpperCase() || "E"}
                            </div>
                            <strong>{employee.name}</strong>
                          </div>
                        </td>

                        <td>{employee.age}</td>

                        <td>{employee.email}</td>

                        <td className={styles.salary}>
                          ₹{Number(employee.salary).toLocaleString("en-IN")}
                        </td>

                        <td>
                          <div className={styles.actionButtons}>
                            <button
                              className={styles.editButton}
                              onClick={() => handleEdit(employee)}
                            >
                              Edit
                            </button>

                            <button
                              className={styles.deleteButton}
                              onClick={() => handleDelete(employee.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </section>

          <footer className={styles.footer}>
            CEPTM Employee Management System
            <span>Powered by Next.js, Go & PostgreSQL</span>
          </footer>

        </section>
      </main>

      {/* ADD / EDIT POPUP */}
      {showForm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>

            <div className={styles.modalHeader}>
              <div>
                <h2>
                  {editingEmployee
                    ? "Edit Employee"
                    : "Add New Employee"}
                </h2>
                <p>Enter the employee details below.</p>
              </div>

              <button
                className={styles.closeButton}
                onClick={closeForm}
                type="button"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>

                {!editingEmployee && (
                  <div className={styles.formGroup}>
                    <label>Employee ID</label>
                    <input
                      type="number"
                      name="id"
                      value={formData.id}
                      onChange={handleChange}
                      placeholder="Enter employee ID"
                      min="1"
                      required
                    />
                  </div>
                )}

                <div className={styles.formGroup}>
                  <label>Employee Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter employee name"
                    maxLength="100"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    placeholder="Enter age"
                    min="1"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    maxLength="150"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Salary (₹)</label>
                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    placeholder="Enter salary"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>

              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.submitButton}
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingEmployee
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
