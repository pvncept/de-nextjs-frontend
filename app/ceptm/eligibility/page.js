
"use client";
import Link from "next/link";
import { useState } from "react";
import styles from "./page.module.css";

const API_URL =
  process.env.NEXT_PUBLIC_CEPTM_API_URL || "http://localhost:8080";

const initialForm = {
  empname: "",
  designation: "MTS",
  dojgds: "",
  dojmts: "",
  dojpm: "",
};

export default function EligibilityPage() {
  const [formData, setFormData] = useState(initialForm);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Convert HTML date input (YYYY-MM-DD) to DD-MM-YYYY
  const formatDate = (date) => {
    if (!date) return "";

    const [year, month, day] = date.split("-");
    return `${day}-${month}-${year}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult("");

    try {
      const payload = {
        empname: formData.empname.trim(),
        designation: formData.designation,
        dojgds: formatDate(formData.dojgds),
        dojmts: formatDate(formData.dojmts),
        dojpm: formatDate(formData.dojpm),
      };

      const response = await fetch(
        `${API_URL}/v1/batch-test/check-eligibility`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to check eligibility"
        );
      }

      setResult(data.data);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialForm);
    setResult("");
    setError("");
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
  <div>
    <p className={styles.breadcrumb}>
      CEPTM / Employee Management / Eligibility
    </p>

    <h1>Employee Eligibility Checker</h1>

    <p className={styles.subtitle}>
      Check employee promotional eligibility using date of joining.
    </p>
  </div>

  <div className={styles.headerActions}>
    <div className={styles.headerIcon}>📋</div>

    <Link href="/ceptm/employees" className={styles.homeButton}>
      ← Go to Home
    </Link>
  </div>
</header>

      <main className={styles.content}>
        <section className={styles.formCard}>
          <div className={styles.cardHeader}>
            <div>
              <h2>Employee Details</h2>
              <p>Enter the employee information below.</p>
            </div>
            <span className={styles.stepBadge}>Eligibility Check</span>
          </div>

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>Employee Name</label>
                <input
                  type="text"
                  name="empname"
                  value={formData.empname}
                  onChange={handleChange}
                  placeholder="Enter employee name"
                  maxLength="100"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Current Designation</label>
                <select
                  name="designation"
                  value={formData.designation}
                  onChange={handleChange}
                  required
                >
                  <option value="GDS">GDS</option>
                  <option value="MTS">MTS</option>
                  <option value="POSTMAN">POSTMAN</option>
                  <option value="POSTAL ASSISTANT">
                    POSTAL ASSISTANT
                  </option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Date of Joining – GDS</label>
                <input
                  type="date"
                  name="dojgds"
                  value={formData.dojgds}
                  onChange={handleChange}
                />
                <small>Optional if not applicable.</small>
              </div>

              <div className={styles.formGroup}>
                <label>Date of Joining – MTS</label>
                <input
                  type="date"
                  name="dojmts"
                  value={formData.dojmts}
                  onChange={handleChange}
                />
                <small>Optional if not applicable.</small>
              </div>

              <div className={styles.formGroup}>
                <label>Date of Joining – Postman</label>
                <input
                  type="date"
                  name="dojpm"
                  value={formData.dojpm}
                  onChange={handleChange}
                />
                <small>Optional if not applicable.</small>
              </div>
            </div>

            {error && (
              <div className={styles.errorMessage}>
                ⚠ {error}
              </div>
            )}

            <div className={styles.formActions}>
              <button
                type="button"
                className={styles.resetButton}
                onClick={handleReset}
                disabled={loading}
              >
                Reset
              </button>

              <button
                type="submit"
                className={styles.submitButton}
                disabled={loading}
              >
                {loading
                  ? "Checking Eligibility..."
                  : "Check Eligibility →"}
              </button>
            </div>
          </form>
        </section>

        {result && (
          <section className={styles.resultCard}>
            <div className={styles.resultIcon}>✓</div>
            <div>
              <h2>Eligibility Result</h2>
              <p>{result}</p>
            </div>
          </section>
        )}

        <div className={styles.note}>
          <strong>Note:</strong> Dates are automatically converted
          to DD-MM-YYYY format before sending the request to the Go API.
        </div>
      </main>
    </div>
  );
}
