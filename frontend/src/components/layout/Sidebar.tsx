import { NavLink, useLocation } from "react-router-dom";
import { NavMenu } from "@/components/layout/NavMenu";

const linkBaseStyles =
  "block rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent";
const linkActiveStyles =
  "block rounded-md px-3 py-2 text-sm font-medium bg-primary text-primary-foreground";

function navLinkClassName({ isActive }: { isActive: boolean }) {
  return isActive ? linkActiveStyles : linkBaseStyles;
}

export function Sidebar() {
  const location = useLocation();
  const isElementsRoute = location.pathname.startsWith("/elements");

  return (
    <nav aria-label="Main navigation">
      <div className="space-y-1">
        <NavLink
          to="/dashboard"
          data-testid="nav-menu-dashboard"
          className={navLinkClassName}
        >
          Dashboard
        </NavLink>

        <NavMenu
          label="Elements"
          testId="nav-menu-elements"
          isActive={isElementsRoute}
        >
          <NavLink
            to="/elements/buttons"
            data-testid="nav-submenu-buttons"
            className={navLinkClassName}
          >
            Buttons
          </NavLink>
          <NavLink
            to="/elements/checkboxes"
            data-testid="nav-submenu-checkboxes"
            className={navLinkClassName}
          >
            Checkboxes
          </NavLink>
        </NavMenu>

        <NavLink
          to="/todos"
          data-testid="nav-menu-todos"
          className={navLinkClassName}
        >
          Todos
        </NavLink>
      </div>
    </nav>
  );
}
