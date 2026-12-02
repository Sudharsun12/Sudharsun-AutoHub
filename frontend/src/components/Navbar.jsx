import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <NavLink to="/" className="brand-logo">
        Sudharsun <span>AutoHub</span>
      </NavLink>

      <nav className="links" aria-label="Primary Navigation">
        <NavLink to="/" end>
          Home
        </NavLink>
        <NavLink to="/cars">Buy Cars</NavLink>
        <NavLink to="/sell" className="nav-sell-pill">
          Sell Car
        </NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/services">Services</NavLink>
        <NavLink to="/contact">Contact</NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
