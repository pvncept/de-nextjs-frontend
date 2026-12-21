
"use client";

import { useState } from "react";
import Employee from "./Employee";
import { useEmployeeContext } from "../context/EmployeeContext";

export default function EmployeeManager() {

    // Initial Employee Data
    const {employees, setEmployees} = useEmployeeContext();

    // Form States
    const [empName, setEmpName] = useState("");
    const [designation, setDesignation] = useState("");
    const [salary, setSalary] = useState("");

    // Edit State
    const [editingId, setEditingId] = useState(null);

    // Search and Filter States
    const [search, setSearch] = useState("");
    const [filterDesignation, setFilterDesignation] = useState("All");

    // Clear Form
    function clearForm() {
        setEmpName("");
        setDesignation("");
        setSalary("");
        setEditingId(null);
    }

    // Add or Update Employee
    function saveEmployee(event) {

        event.preventDefault();

        if (!empName.trim() || !designation.trim() || salary === "") {
            alert("Please fill all fields");
            return;
        }

        const newEmployee = {
            id: editingId !== null
                ? editingId
                : Date.now(),

            empName: empName.trim(),
            designation: designation.trim(),
            salary: Number(salary)
        };

        if (editingId !== null) {

            // Update Employee
            setEmployees(current =>
                current.map(employee =>
                    employee.id === editingId
                        ? newEmployee
                        : employee
                )
            );

        } else {

            // Add Employee
            setEmployees(current => [
                ...current,
                newEmployee
            ]);

        }

        clearForm();
    }

    // Edit Employee
    function editEmployee(employee) {

        setEditingId(employee.id);

        setEmpName(employee.empName);
        setDesignation(employee.designation);
        setSalary(String(employee.salary));

    }

    // Delete Employee
    function deleteEmployee(id) {

        setEmployees(current =>
            current.filter(employee => employee.id !== id)
        );

        if (editingId === id) {
            clearForm();
        }
    }

    // Search and Filter Employees
    const filteredEmployees = employees.filter(employee => {

        const matchesSearch = employee.empName
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesDesignation =
            filterDesignation === "All" ||
            employee.designation === filterDesignation;

        return matchesSearch && matchesDesignation;

    });

    // Available Designations
    const designations = [
        ...new Set(employees.map(employee => employee.designation))
    ];

    return (

        <div className="min-h-screen bg-gray-100 p-6">

            <div className="max-w-6xl mx-auto">

                {/* Dashboard Header */}
                <div className="bg-blue-700 text-white p-6 rounded-xl mb-8 shadow-lg">

                    <h1 className="text-3xl font-bold">
                        Employee Management System
                    </h1>

                    <p className="mt-2">
                        Manage your employees easily
                    </p>

                </div>

                {/* Employee Count */}
                <div className="bg-white p-5 rounded-xl shadow-md mb-8">

                    <h2 className="text-lg text-gray-600">
                        Total Employees
                    </h2>

                    <p className="text-4xl font-bold text-blue-700">
                        {employees.length}
                    </p>

                </div>

                {/* Employee Form */}
                <div className="bg-white p-6 rounded-xl shadow-md mb-8">

                    <h2 className="text-2xl font-bold text-gray-800 mb-5">

                        {editingId !== null
                            ? "Edit Employee"
                            : "Add New Employee"}

                    </h2>

                    <form onSubmit={saveEmployee}>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                            {/* Employee Name */}
                            <input
                                type="text"
                                placeholder="Employee Name"
                                value={empName}
                                onChange={event =>
                                    setEmpName(event.target.value)
                                }
                                className="border border-gray-300 rounded-lg p-3"
                            />

                            {/* Designation */}
                            <input
                                type="text"
                                placeholder="Designation"
                                value={designation}
                                onChange={event =>
                                    setDesignation(event.target.value)
                                }
                                className="border border-gray-300 rounded-lg p-3"
                            />

                            {/* Salary */}
                            <input
                                type="number"
                                placeholder="Salary"
                                value={salary}
                                onChange={event =>
                                    setSalary(event.target.value)
                                }
                                min="0"
                                className="border border-gray-300 rounded-lg p-3"
                            />

                        </div>

                        <div className="flex gap-3 mt-5">

                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                            >

                                {editingId !== null
                                    ? "Update Employee"
                                    : "Add Employee"}

                            </button>

                            {editingId !== null && (

                                <button
                                    type="button"
                                    onClick={clearForm}
                                    className="bg-gray-500 text-white px-6 py-3 rounded-lg hover:bg-gray-600"
                                >
                                    Cancel
                                </button>

                            )}

                        </div>

                    </form>

                </div>

                {/* Employee List */}
                <div className="bg-white p-6 rounded-xl shadow-md">

                    <h2 className="text-2xl font-bold text-gray-800 mb-5">
                        Employee List
                    </h2>

                    {/* Search and Filter */}
                    <div className="flex flex-col md:flex-row gap-4 mb-6">

                        {/* Search Employee */}
                        <input
                            type="text"
                            placeholder="Search employee by name..."
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                            className="border border-gray-300 rounded-lg p-3 flex-1"
                        />

                        {/* Filter Designation */}
                        <select
                            value={filterDesignation}
                            onChange={event =>
                                setFilterDesignation(event.target.value)
                            }
                            className="border border-gray-300 rounded-lg p-3"
                        >

                            <option value="All">
                                All Designations
                            </option>

                            {designations.map(item => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}

                        </select>

                    </div>

                    {/* Employee Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        {filteredEmployees.map(employee => (

                            <Employee
                                key={employee.id}
                                employee={employee}
                                onEdit={editEmployee}
                                onDelete={deleteEmployee}
                            />

                        ))}

                    </div>

                    {/* No Employees Found */}
                    {filteredEmployees.length === 0 && (

                        <p className="text-center text-gray-500 py-10">
                            No employees found.
                        </p>

                    )}

                    {/* Matching Employee Count */}
                    <p className="text-gray-500 mt-6 text-sm">

                        Showing {filteredEmployees.length} of {employees.length} employees

                    </p>

                </div>

            </div>

        </div>

    );
}
