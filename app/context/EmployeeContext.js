
"use client";

import { createContext, useContext, useState } from "react";

const EmployeeContext = createContext(null);

export function EmployeeProvider({ children }) {

    const [employees, setEmployees] = useState([
        {
            id: 1,
            empName: "Ramesh",
            designation: "Developer",
            salary: 30000
        },
        {
            id: 2,
            empName: "Suresh",
            designation: "Manager",
            salary: 45000
        }
    ]);

    return (
        <EmployeeContext.Provider
            value={{
                employees,
                setEmployees
            }}
        >
            {children}
        </EmployeeContext.Provider>
    );
}

export function useEmployeeContext() {

    const context = useContext(EmployeeContext);

    if (!context) {
        throw new Error(
            "useEmployeeContext must be used inside EmployeeProvider"
        );
    }

    return context;
}
