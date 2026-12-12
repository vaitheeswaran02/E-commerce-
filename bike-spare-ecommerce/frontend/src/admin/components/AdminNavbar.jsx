
import { Bell, UserCircle } from "lucide-react";

const AdminNavbar = () => {
  return (
    <header className="admin-navbar">
      <div>
        <h3>Admin Panel</h3>
        <p>Manage your bike spare parts store</p>
      </div>

      <div className="navbar-profile">
        <Bell size={20} />
        <UserCircle size={30} />
        <span>Administrator</span>
      </div>
    </header>
  );
};

export default AdminNavbar;
