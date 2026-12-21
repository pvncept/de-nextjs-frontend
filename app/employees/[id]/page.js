
"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useEmployeeContext } from "../../context/EmployeeContext";

export default function EmployeeDetails() {

    const params = useParams();

    const employeeId = Number(params.id);

    const { employees } = useEmployeeContext();

    const employee = employees.find(
        item => item.id === employeeId
    );

    if (!employee) {
        return (
            <div className="min-h-screen bg-gray-100 p-8">

                <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-md">

                    <h1 className="text-2xl font-bold text-red-600">
                        Employee Not Found
                    </h1>

                    <Link
                        href="/"
                        className="text-blue-600 underline mt-5 inline-block"
                    >
                        Back to Employee List
                    </Link>

                </div>

            </div>
        );
    }

    return (

        <div className="min-h-screen bg-gray-100 p-8">

            <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-md">

                <h1 className="text-3xl font-bold text-blue-700 mb-6">
                    Employee Details
                </h1>

                <div className="space-y-4">

                    <p>
                        <strong>Employee ID:</strong> {employee.id}
                    </p>

                    <p>
                        <strong>Name:</strong> {employee.empName}
                    </p>

                    <p>
                        <strong>Designation:</strong> {employee.designation}
                    </p>

                    <p>
                        <strong>Salary:</strong> ₹
                        {Number(employee.salary).toLocaleString("en-IN")}
                    </p>

                </div>

                <Link
                    href="/"
                    className="inline-block mt-8 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                >
                    Back to Employee List
                </Link>

            </div>

        </div>

    );
}
