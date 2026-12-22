
import { EmployeeProvider } from "./context/EmployeeContext";
import "./globals.css";

export const metadata = {
    title: "CEPTM",
    description: "CEPTM Employee Management System",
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
