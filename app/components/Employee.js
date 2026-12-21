import Link from "next/link";
export default function Employee({ employee, onDelete, onEdit }) {
    return (
        <div className="bg-white p-5 rounded-xl shadow-md border border-gray-200">

            <Link href={`/employees/${employee.id}`}>
                 <h3 className="text-xl font-bold text-blue-700 mb-2 hover:underline">
                    {employee.empName}
                </h3>
            </Link>

            <p className="text-gray-600">
                Employee ID: {employee.id}
            </p>

            <p className="text-gray-600">
                Designation: {employee.designation}
            </p>

            <p className="text-gray-600 mb-4">
                Salary: ₹{Number(employee.salary).toLocaleString("en-IN")}
            </p>

            <div className="flex gap-3">

                <button
                    onClick={() => onEdit(employee)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                    Edit
                </button>

                <button
                    onClick={() => onDelete(employee.id)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                >
                    Delete
                </button>

            </div>

        </div>
    );
}
