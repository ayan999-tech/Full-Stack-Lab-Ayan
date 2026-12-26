import { Outlet } from "react-router-dom";
import { Navbar } from "../components/navigation/Navbar.jsx";
import { Footer } from "../components/navigation/Footer.jsx";

export function StorefrontLayout() {
  return (
    <>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
