import { Link } from "react-router-dom";
import { ArrowUpRight, CircleUserRound, RefreshCw } from "lucide-react";
export default function AdminNavbar({ refresh, loading }) {
  return (
    
    <header className="admin-navbar">
      <strong>Store management</strong>
      <Link to="/">
        View store <ArrowUpRight size={16} />
      </Link>
      <button
        aria-label="Refresh inventory"
        title="Refresh inventory"
        disabled={loading}
        onClick={refresh}
      >
        <RefreshCw size={17} />
      </button>
      <span>
        <CircleUserRound size={23} />
        Administrator
      </span>
    </header>
    
  );
}
