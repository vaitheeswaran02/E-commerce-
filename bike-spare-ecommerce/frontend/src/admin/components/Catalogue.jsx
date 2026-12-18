import { useOutletContext } from "react-router-dom";
import { Package, Pencil, Plus } from "lucide-react";
export function PageTitle({ title, children }) {
  const { edit } = useOutletContext();
  return (
    
    <div className="admin-row admin-title">
      <div>
        <h1>{title}</h1>
        <p>{children}</p>
      </div>
      <button className="admin-primary" onClick={() => edit({})}>
        <Plus size={18} />
        Add product
      </button>
    </div>
    
  );
}
export function PartsTable({ rows }) {
  const { edit } = useOutletContext();
  return rows.length ? (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            {["Product", "Category", "Price", "Stock", "Status", "Edit"].map(
              (h) => (
                <th key={h}>{h}</th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p._id}>
              <td>
                <button className="part-link" onClick={() => edit(p)}>
                  {p.images?.[0] ? (
                    <img
                      alt=""
                      src={p.images[0]}
                      onError={(e) => (e.currentTarget.hidden = true)}
                    />
                  ) : (
                    <Package size={30} />
                  )}
                  <span>
                    {p.name}
                    <small>{p.sku}</small>
                  </span>
                </button>
              </td>
              <td>{p.category}</td>
              <td>₹{p.price.toLocaleString("en-IN")}</td>
              <td>{p.stock}</td>
              <td>
                <span
                  className={"stock-pill " + (p.stock <= 10 ? "warning" : "")}
                >
                  {p.stock === 0
                    ? "Out of stock"
                    : p.stock <= 10
                      ? "Low stock"
                      : "In stock"}
                </span>
              </td>
              <td>
                <button aria-label={"Edit " + p.name} onClick={() => edit(p)}>
                  <Pencil size={16} />
                </button>
              </td>
            </tr>
      
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <p className="admin-empty">No products to display.</p>
  );
}
