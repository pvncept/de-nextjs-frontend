"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

const API_URL = "http://localhost:8080/api/employees";
// const API_URL = "https://demo-api-go-backend.onrender.com/api/employees";

const ELIGIBILITY_URL = API_URL.replace(/employees$/, "eligibility");

const emptyForm = {
  employee_id: "",
  current_post: "GDS",
  education: "",
  community: "",
  date_of_birth: "",
  gds_join_date: "",
  mts_join_date: "",
  postman_join_date: "",
  pa_join_date: "",
  lsg_join_date: "",
  ip_join_date: "",
  pa_type: "",
  is_confirmed: false,
  has_good_record: false,
  in_rms_wing: false,
};

// Fields shown in the form for each post
const POST_FIELDS = {
  GDS: ["date_of_birth", "gds_join_date"],
  MTS: ["date_of_birth", "mts_join_date", "gds_join_date"],
  POSTMAN: ["date_of_birth", "postman_join_date", "gds_join_date", "mts_join_date"],
  "PA/SA": ["date_of_birth", "pa_join_date", "pa_type", "is_confirmed", "has_good_record"],
  "LSG+": ["date_of_birth", "pa_join_date", "lsg_join_date", "in_rms_wing"],
  "IP/ASP": ["date_of_birth", "ip_join_date"],
};

const REQUIRED_FIELDS = {
  GDS: ["date_of_birth", "gds_join_date"],
  MTS: ["date_of_birth", "mts_join_date"],
  POSTMAN: ["date_of_birth", "postman_join_date"],
  "PA/SA": ["date_of_birth", "pa_join_date", "pa_type"],
  "LSG+": ["date_of_birth", "pa_join_date", "lsg_join_date"],
  "IP/ASP": ["date_of_birth", "ip_join_date"],
};

// Saved history of earlier posts is kept when a record is edited
const HISTORY_FIELDS = {
  GDS: [],
  MTS: [],
  POSTMAN: [],
  "PA/SA": ["gds_join_date", "mts_join_date", "postman_join_date"],
  "LSG+": ["gds_join_date", "mts_join_date", "postman_join_date"],
  "IP/ASP": ["gds_join_date", "mts_join_date",
    "postman_join_date", "pa_join_date", "lsg_join_date"],
};

async function readResponse(response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

function dateValue(value) {
  return value || null;
}

function formatDate(value) {
  if (!value) return "-";

  return new Date(value + "T00:00:00").toLocaleDateString("en-IN");
}

function formatEducation(value) {
  const education = {
    0: "Below 10th",
    10: "10th",
    12: "12th",
    15: "Graduation",
  };

  return education[value] || value;
}

export default function ApiDemoPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [formData, setFormData] = useState({ ...emptyForm });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [check, setCheck] = useState(null); // eligibility popup inputs
  const [outcome, setOutcome] = useState(null);
  const [checking, setChecking] = useState(false);

  // GET: Fetch employees
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);
      const result = await readResponse(response);

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Unable to fetch employees"
        );
      }

      if (!Array.isArray(result)) {
        throw new Error("Unexpected employee API response");
      }

      setEmployees(result);
      setApiConnected(true);
    } catch (err) {
      setApiConnected(false);
      setError(err.message || "Unable to connect to backend");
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
        employee.employee_id,
        employee.current_post,
        formatEducation(employee.education),
        employee.community,
        employee.pa_type,
      ].some((field) =>
        String(field ?? "").toLowerCase().includes(value)
      )
    );
  }, [employees, search]);

  // Dashboard calculations
  const totalEmployees = employees.length;

  const departmentalEmployees = employees.filter(
    (employee) => employee.current_post !== "GDS"
  ).length;

  const totalPosts = new Set(
    employees
      .map((employee) => employee.current_post)
      .filter(Boolean)
  ).size;

  // Open Add Employee form
  const handleAdd = () => {
    setEditingEmployee(null);
    setFormData({ ...emptyForm });
    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Open Edit Employee form
  const handleEdit = (employee) => {
    setEditingEmployee(employee);

    setFormData({
      employee_id: employee.employee_id || "",
      current_post: employee.current_post || "GDS",
      education: String(employee.education ?? ""),
      community: employee.community || "",

      date_of_birth: employee.date_of_birth || "",
      gds_join_date: employee.gds_join_date || "",
      mts_join_date: employee.mts_join_date || "",
      postman_join_date: employee.postman_join_date || "",
      pa_join_date: employee.pa_join_date || "",
      lsg_join_date: employee.lsg_join_date || "",
      ip_join_date: employee.ip_join_date || "",

      pa_type: employee.pa_type || "",

      is_confirmed: employee.is_confirmed ?? false,
      has_good_record: employee.has_good_record ?? false,
      in_rms_wing: employee.in_rms_wing ?? false,
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const shows = (name) => POST_FIELDS[formData.current_post].includes(name);
  const needs = (name) => REQUIRED_FIELDS[formData.current_post].includes(name);

  // Shown fields come from the form; hidden ones are cleared or kept as history
  const valueFor = (name) => {
    if (shows(name)) return formData[name];
    if (HISTORY_FIELDS[formData.current_post].includes(name)) {
      return editingEmployee?.[name];
    }
    return null;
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
        employee_id: formData.employee_id.trim(),
        current_post: formData.current_post,
        education: Number(formData.education),
        community: formData.community,

        date_of_birth: dateValue(valueFor("date_of_birth")),
        gds_join_date: dateValue(valueFor("gds_join_date")),
        mts_join_date: dateValue(valueFor("mts_join_date")),
        postman_join_date: dateValue(valueFor("postman_join_date")),
        pa_join_date: dateValue(valueFor("pa_join_date")),
        lsg_join_date: dateValue(valueFor("lsg_join_date")),
        ip_join_date: dateValue(valueFor("ip_join_date")),

        pa_type: valueFor("pa_type") || null,

        is_confirmed: Boolean(valueFor("is_confirmed")),
        has_good_record: Boolean(valueFor("has_good_record")),
        in_rms_wing: Boolean(valueFor("in_rms_wing")),
      };

      const url = isEditing
        ? `${API_URL}/${encodeURIComponent(editingEmployee.employee_id)}`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await readResponse(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.error || result.message || "Unable to save employee"
        );
      }

      setShowForm(false);
      setEditingEmployee(null);
      setFormData({ ...emptyForm });

      await fetchEmployees();

      setMessage(
        isEditing
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // DELETE: Remove employee
  const handleDelete = async (employeeID) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete employee ${employeeID}?`
    );

    if (!confirmed) return;

    setMessage("");
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/${encodeURIComponent(employeeID)}`,
        {
          method: "DELETE",
        }
      );

      const result = await readResponse(response);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.error || result.message || "Unable to delete employee"
        );
      }

      setMessage("Employee deleted successfully!");
      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Unable to delete employee");
    }
  };

  // Eligibility popup
  const openCheck = () => {
    setCheck({ id: "", vy: String(new Date().getFullYear() + 1), cutoff: "" });
    setOutcome(null);
    setShowForm(false);
  };

  const changeCheck = (e) => {
    setCheck({ ...check, [e.target.name]: e.target.value });
    setOutcome(null);
  };

  const handleCheck = async (e) => {
    e.preventDefault();
    setChecking(true);
    setOutcome(null);

    try {
      const response = await fetch(
        `${ELIGIBILITY_URL}?${new URLSearchParams(check)}`
      );
      const result = await readResponse(response);

      if (!response.ok || !Array.isArray(result.lines)) {
        setOutcome({
          error: result.error || "Unable to check eligibility",
          missing: result.code === "EMPLOYEE_NOT_FOUND",
        });
      } else {
        setOutcome({ lines: result.lines });
      }
    } catch {
      setOutcome({ error: "Unable to connect to backend" });
    } finally {
      setChecking(false);
    }
  };

  const addMissingEmployee = () => {
    handleAdd();
    setFormData({ ...emptyForm, employee_id: check.id.trim() });
    setCheck(null);
  };

  // Close Add/Edit form
  const closeForm = () => {
    setShowForm(false);
    setEditingEmployee(null);
    setFormData({ ...emptyForm });
    setError("");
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
            href="/api-demo"
            className={`${styles.navItem} ${styles.active}`}
          >
            <span>👥</span>
            Employees
          </Link>

          <button
            type="button"
            className={styles.navItem}
            onClick={handleAdd}
          >
            <span>➕</span>
            Add Employee
          </button>

          <button
            type="button"
            className={styles.navItem}
            onClick={openCheck}
          >
            <span>📋</span>
            Check Promotion Eligibility
          </button>
        </nav>

        <div className={styles.sidebarFooter}>
          <span className={styles.sidebarDot}></span>

          <div>
            <strong>Backend Status</strong>
            <p>{apiConnected ? "Connected" : "Disconnected"}</p>
            <small>Go API</small>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className={styles.mainContent}>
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

          {error && !showForm && (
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
              <div className={styles.statIcon}>🏢</div>
              <div>
                <p>Departmental Employees</p>
                <h3>{departmentalEmployees}</h3>
              </div>
            </div>

            <div className={`${styles.statCard} ${styles.statGreen}`}>
              <div className={styles.statIcon}>📋</div>
              <div>
                <p>Employee Posts</p>
                <h3>{totalPosts}</h3>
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

            {/* SEARCH */}
            <div className={styles.toolbar}>
              <div className={styles.searchBox}>
                <span>⌕</span>

                <input
                  type="text"
                  placeholder="Search by employee ID, post or community..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button onClick={() => setSearch("")}>×</button>
                )}
              </div>
            </div>

            {/* TABLE */}
            <div className={styles.tableWrapper}>
              <table className={styles.employeeTable}>
                <thead>
                  <tr>
                    <th>EMPLOYEE ID</th>
                    <th>CURRENT POST</th>
                    <th>EDUCATION</th>
                    <th>COMMUNITY</th>
                    <th>DATE OF BIRTH</th>
                    <th>JOINING DATE</th>
                    <th>CONFIRMED</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="8" className={styles.emptyState}>
                        Loading employees...
                      </td>
                    </tr>
                  ) : filteredEmployees.length === 0 ? (
                    <tr>
                      <td colSpan="8" className={styles.emptyState}>
                        {!apiConnected
                          ? "Unable to load employees."
                          : "No employees found."}
                      </td>
                    </tr>
                  ) : (
                    filteredEmployees.map((employee) => {
                      const joiningDate =
                        employee.current_post === "GDS"
                          ? employee.gds_join_date
                          : employee.current_post === "MTS"
                          ? employee.mts_join_date
                          : employee.current_post === "POSTMAN"
                          ? employee.postman_join_date
                          : employee.current_post === "PA/SA"
                          ? employee.pa_join_date
                          : employee.current_post === "LSG+"
                          ? employee.lsg_join_date
                          : employee.current_post === "IP/ASP"
                          ? employee.ip_join_date
                          : null;

                      return (
                        <tr key={employee.employee_id}>
                          <td>
                            <span className={styles.employeeId}>
                              {employee.employee_id}
                            </span>
                          </td>

                          <td>
                            <strong>{employee.current_post}</strong>
                          </td>

                          <td>{formatEducation(employee.education)}</td>
                          <td>{employee.community}</td>

                          <td>{formatDate(employee.date_of_birth)}</td>
                          <td>{formatDate(joiningDate)}</td>

                          <td>
                            {employee.is_confirmed ? "Yes" : "No"}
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
                                onClick={() => handleDelete(employee.employee_id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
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

      {/* ELIGIBILITY POPUP */}
      {check && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <h2>Check Promotion Eligibility</h2>
                <p>Enter the employee ID and vacancy year.</p>
              </div>

              <button
                className={styles.closeButton}
                onClick={() => setCheck(null)}
                type="button"
              >
                ×
              </button>
            </div>

            <div className={styles.modalBody}>
              <form onSubmit={handleCheck}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Employee ID</label>
                    <input name="id" value={check.id} onChange={changeCheck} required />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Vacancy Year</label>
                    <input
                      type="number"
                      name="vy"
                      value={check.vy}
                      onChange={changeCheck}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Accountant Cut-off Date (PA/SA only)</label>
                    <input
                      type="date"
                      name="cutoff"
                      value={check.cutoff}
                      onChange={changeCheck}
                    />
                  </div>
                </div>

                {outcome?.error && (
                  <div className={styles.errorMessage} style={{ marginTop: 20 }}>
                    ⚠ {outcome.error}
                  </div>
                )}

                {outcome?.lines && (
                  <div className={styles.employeeDetailsSection}>
                    <h3>Result</h3>
                    {outcome.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                )}

                <div className={styles.modalActions}>
                  {outcome?.missing && (
                    <button
                      type="button"
                      className={styles.cancelButton}
                      onClick={addMissingEmployee}
                    >
                      Add Employee
                    </button>
                  )}

                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={() => setCheck(null)}
                  >
                    Close
                  </button>

                  <button type="submit" className={styles.submitButton} disabled={checking}>
                    {checking ? "Checking..." : "Check"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT POPUP */}
      {showForm && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            {/* MODAL HEADER */}
            <div className={styles.modalHeader}>
              <div>
                <h2>
                  {editingEmployee ? "Edit Employee" : "Add New Employee"}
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

            {/* SCROLLABLE MODAL BODY */}
            <div className={styles.modalBody}>
              <form onSubmit={handleSubmit}>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label>Employee ID</label>
                    <input
                      type="text"
                      name="employee_id"
                      value={formData.employee_id}
                      onChange={handleChange}
                      placeholder="Enter employee ID"
                      maxLength={20}
                      required
                      disabled={editingEmployee !== null}
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label>Current Post</label>
                    <select
                      name="current_post"
                      value={formData.current_post}
                      onChange={handleChange}
                      required
                    >
                      <option value="GDS">GDS</option>
                      <option value="MTS">MTS</option>
                      <option value="POSTMAN">POSTMAN</option>
                      <option value="PA/SA">PA/SA</option>
                      <option value="LSG+">LSG+</option>
                      <option value="IP/ASP">IP/ASP</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Education</label>
                    <select
                      name="education"
                      value={formData.education}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Education</option>
                      <option value="0">Below 10th</option>
                      <option value="10">10th</option>
                      <option value="12">12th</option>
                      <option value="15">Graduation</option>
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label>Community</label>
                    <select
                      name="community"
                      value={formData.community}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Community</option>
                      <option value="UR">UR</option>
                      <option value="OBC">OBC</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                    </select>
                  </div>

                  {shows("date_of_birth") && (
                  <div className={styles.formGroup}>
                    <label>Date of Birth</label>
                    <input
                      type="date"
                      name="date_of_birth"
                      required={needs("date_of_birth")}
                      value={formData.date_of_birth}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("gds_join_date") && (
                  <div className={styles.formGroup}>
                    <label>GDS Joining Date</label>
                    <input
                      type="date"
                      name="gds_join_date"
                      required={needs("gds_join_date")}
                      value={formData.gds_join_date}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("mts_join_date") && (
                  <div className={styles.formGroup}>
                    <label>MTS Joining Date</label>
                    <input
                      type="date"
                      name="mts_join_date"
                      required={needs("mts_join_date")}
                      value={formData.mts_join_date}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("postman_join_date") && (
                  <div className={styles.formGroup}>
                    <label>Postman Joining Date</label>
                    <input
                      type="date"
                      name="postman_join_date"
                      required={needs("postman_join_date")}
                      value={formData.postman_join_date}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("pa_join_date") && (
                  <div className={styles.formGroup}>
                    <label>PA/SA Joining Date</label>
                    <input
                      type="date"
                      name="pa_join_date"
                      required={needs("pa_join_date")}
                      value={formData.pa_join_date}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("lsg_join_date") && (
                  <div className={styles.formGroup}>
                    <label>LSG Joining Date</label>
                    <input
                      type="date"
                      name="lsg_join_date"
                      required={needs("lsg_join_date")}
                      value={formData.lsg_join_date}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("ip_join_date") && (
                  <div className={styles.formGroup}>
                    <label>IP/ASP Joining Date</label>
                    <input
                      type="date"
                      name="ip_join_date"
                      required={needs("ip_join_date")}
                      value={formData.ip_join_date}
                      onChange={handleChange}
                    />
                  </div>
                  )}

                  {shows("pa_type") && (
                  <div className={styles.formGroup}>
                    <label>PA Type</label>
                    <select
                      name="pa_type"
                      required={needs("pa_type")}
                      value={formData.pa_type}
                      onChange={handleChange}
                    >
                      <option value="">Select PA Type</option>
                      <option value="PO">PO</option>
                      <option value="SA">SA</option>
                      <option value="CORO">CORO</option>
                      <option value="SBCO">SBCO</option>
                    </select>
                  </div>
                  )}
                </div>

                {/* EMPLOYEE DETAILS - ALIGNED CHECKBOXES */}
                {(shows("is_confirmed") || shows("in_rms_wing")) && (
                <div className={styles.employeeDetailsSection}>
                  <h3>Employee Details</h3>

                  <div className={styles.checkboxList}>
                    {shows("is_confirmed") && (
                    <label className={styles.checkboxOption}>
                      <input
                        type="checkbox"
                        name="is_confirmed"
                        checked={formData.is_confirmed}
                        onChange={handleChange}
                      />
                      <span>Is Confirmed</span>
                    </label>
                    )}

                    {shows("has_good_record") && (
                    <label className={styles.checkboxOption}>
                      <input
                        type="checkbox"
                        name="has_good_record"
                        checked={formData.has_good_record}
                        onChange={handleChange}
                      />
                      <span>Has Good Record</span>
                    </label>
                    )}

                    {shows("in_rms_wing") && (
                    <label className={styles.checkboxOption}>
                      <input
                        type="checkbox"
                        name="in_rms_wing"
                        checked={formData.in_rms_wing}
                        onChange={handleChange}
                      />
                      <span>In RMS Wing</span>
                    </label>
                    )}
                  </div>
                </div>
                )}

                {/* SAVE ERRORS SHOWN INSIDE THE POPUP */}
                {error && (
                  <div className={styles.errorMessage}>⚠ {error}</div>
                )}

                {/* FORM ACTIONS */}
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
        </div>
      )}
    </div>
  );
}