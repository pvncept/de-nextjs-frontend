
"use client";

import { useEffect, useState } from "react";

export default function ApiDemo() {

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [empName, setEmpName] = useState("");
    const [designation, setDesignation] = useState("");
    const [salary, setSalary] = useState("");
    const [editID, setEditID] = useState(null);

    // const API_URL = "http://localhost:8080/api/employees";
    const API_URL = "https://demo-api-go-backend.onrender.com/api/employees";

    async function fetchEmployees() {
        try {
            const response = await fetch(API_URL);
            console.log("response in Fetch :", response);
            if (!response.ok) {
                throw new Error("Unable to fetch employees");
            }

            const data = await response.json();
            console.log("3. Parsed JSON data:", data);
            setEmployees(data);
            setError("");

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchEmployees();
    }, []);

    function clearForm() {
        setEmpName("");
        setDesignation("");
        setSalary("");
        setEditID(null);
    }

    async function saveEmployee(e) {
        e.preventDefault();

        try {
            const isEditing = editID !== null;

            const response = await fetch(
                isEditing ? `${API_URL}/${editID}` : API_URL,
                {
                    method: isEditing ? "PUT" : "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        empName,
                        designation,
                        salary: Number(salary)
                    })
                }
            );

            if (!response.ok) {
                throw new Error(
                    isEditing
                        ? "Unable to update employee"
                        : "Unable to add employee"
                );
            }

            await response.json();

            clearForm();
            await fetchEmployees();

            alert(
                isEditing
                    ? "Employee updated successfully!"
                    : "Employee added successfully!"
            );

        } catch (err) {
            alert(err.message);
        }
    }

    function editEmployee(employee) {
        setEditID(employee.id);
        setEmpName(employee.empName);
        setDesignation(employee.designation);
        setSalary(String(employee.salary));
    }

    async function deleteEmployee(id) {

    const confirmed = window.confirm(
        "Are you sure you want to delete this employee?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

            if (!response.ok) {
                throw new Error("Unable to delete employee");
            }

            if (editID === id) {
                clearForm();
            }

        await fetchEmployees();

        alert("Employee deleted successfully!");

        } catch (err) {
             alert(err.message);
            }
    }
    if (loading) {
        return <h2 className="p-6">Loading employees...</h2>;
    }

    return (
        <div className="min-h-screen bg-gray-200 p-9">

            <h1 className="mb-6 text-3xl font-bold text-blue-800">
                Employee Management
            </h1>

            {error && (
                <p className="mb-4 text-red-600">{error}</p>
            )}

            <div className="mb-8 rounded-lg bg-white p-6 shadow">

                <h2 className="mb-4 text-xl font-bold">
                    {editID !== null ? "Edit Employee" : "Add New Employee"}
                </h2>

                <form onSubmit={saveEmployee} className="space-y-4">

                    <input
                        type="text"
                        placeholder="Employee Name"
                        value={empName}
                        onChange={(e) => setEmpName(e.target.value)}
                        className="w-full rounded border p-3"
                        required
                    />

                    <input
                        type="text"
                        placeholder="Designation"
                        value={designation}
                        onChange={(e) => setDesignation(e.target.value)}
                        className="w-full rounded border p-3"
                        required
                    />

                    <input
                        type="number"
                        placeholder="Salary"
                        value={salary}
                        onChange={(e) => setSalary(e.target.value)}
                        className="w-full rounded border p-3"
                        min="0.01"
                        step="0.01"
                        required
                    />

                    <button
                        type="submit"
                        className="mr-2 rounded bg-green-600 px-6 py-3 text-white hover:bg-green-700"
                    >
                        {editID !== null ? "Update Employee" : "Add Employee"}
                    </button>
     
                    {editID !== null && (
                        <button
                            type="button"
                            onClick={clearForm}
                            className="ml-3 rounded bg-gray-500 px-6 py-3 text-white"
                        >
                            Cancel
                        </button>
                    )}

                </form>

            </div>

            <h2 className="mb-4 text-xl font-semibold">
                Total Employees: {employees.length}
            </h2>

            <div className="overflow-x-auto rounded-lg bg-white shadow">

                <table className="w-full text-left">

                    <thead className="bg-blue-600 text-white">
                        <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Designation</th>
                            <th className="p-3">Salary</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {employees.map((employee) => (
                            <tr key={employee.id} className="border-b">

                                <td className="p-3">{employee.id}</td>
                                <td className="p-3">{employee.empName}</td>
                                <td className="p-3">{employee.designation}</td>
                                <td className="p-3">₹{employee.salary}</td>

                                
                                <td className="p-3">
                                    <button
                                        onClick={() => editEmployee(employee)}
                                        className="mr-2 rounded bg-yellow-500 px-4 py-2 text-white hover:bg-yellow-600"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => deleteEmployee(employee.id)}
                                        className="mr-2 rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                                    >
                                        Delete
                                    </button>
                                </td>


                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>

        </div>
    );
}
