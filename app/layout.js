
import { EmployeeProvider } from "./context/EmployeeContext";
import "./globals.css";

export const metadata = {
    title: "Employee Management System",
    description: "Employee Management Application",
};

export default function RootLayout({ children }) {

    return (
        <html lang="en">
            <body>
                <EmployeeProvider>
                    {children}
                </EmployeeProvider>
            </body>
        </html>
    );
}
