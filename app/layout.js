
import "./globals.css";

export const metadata = {
    title: "CEPTM",
    description: "CEPTM Employee Management System",
};

export default function RootLayout({ children }) {

    return (
        <html lang="en">
            <body>
                {children}
            </body>
        </html>
    );
}
