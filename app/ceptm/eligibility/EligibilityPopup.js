"use client";

import { useState } from "react";
import styles from "../../page.module.css";

async function readResponse(response) {
  const text = await response.text();

  if (!text) return {};

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

export default function EligibilityPopup({ employeesUrl, onClose, onAddEmployee }) {
  const eligibilityUrl = employeesUrl.replace(/employees$/, "eligibility");
  const [check, setCheck] = useState({
    id: "",
    vy: String(new Date().getFullYear() + 1),
    cutoff: "",
  });
  const [outcome, setOutcome] = useState(null);
  const [checking, setChecking] = useState(false);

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
        `${eligibilityUrl}?${new URLSearchParams(check)}`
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

  return (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <h2>Check Promotion Eligibility</h2>
                <p>Enter the employee ID and vacancy year.</p>
              </div>

              <button
                className={styles.closeButton}
                onClick={onClose}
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
                      onClick={() => onAddEmployee(check.id.trim())}
                    >
                      Add Employee
                    </button>
                  )}

                  <button
                    type="button"
                    className={styles.cancelButton}
                    onClick={onClose}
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
  );
}
