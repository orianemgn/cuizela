import { Link, NavLink } from "react-router";

export function Header() {
  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main navigation">
        <Link to="/recipes" className="site-logo">
          cuizela<span>.</span>
        </Link>

        <div className="nav-links">
          <NavLink
            to="/recipes"
            end
            className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
          >
            My recipes
          </NavLink>

          <Link to="/recipes/new" className="button button-primary">
            + New recipe
          </Link>
        </div>
      </nav>
    </header>
  );
}
