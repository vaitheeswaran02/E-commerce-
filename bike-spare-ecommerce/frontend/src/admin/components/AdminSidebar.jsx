import Wordmark from "../../components/Wordmark";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  Warehouse,
  ShoppingBag,
  CodeXml,
  Tags,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    
    <aside className="admin-sidebar">
      <div className="admin-wordmark">
        <Wordmark />
      </div>
      <nav aria-label="Store administration">
        {[
          [LayoutDashboard, "Dashboard"],
          [Package, "Products"],
          [Warehouse, "Inventory"],
          [Tags, "Categories"],
          [ShoppingBag, "Orders"],
          [CodeXml, "Developer"],
        ].map(([Icon, name]) => (
          <NavLink key={name} to={"/admin/" + name.toLowerCase()}>
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>
      
      <button
        onClick={() => {
          logout();
          navigate("/login", { replace: true });
        }}
      >
        <LogOut size={18} />
        Sign out
      </button>
    </aside>
  );
}
