import { useOutletContext, useSearchParams } from "react-router-dom";
import { PartsTable, PageTitle } from "../components/Catalogue";
export default function AdminProducts({ inventory }) {
  const { products } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const value = (key) => params.get(key) || "";
  function update(key, v) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (v) next.set(key, v);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const rows = products.filter(
    (p) =>
      ["brand", "category"].every(
        (key) => !value(key) || value(key) === p[key],
      ) &&
      [p.name, p.sku, p.brand, ...(p.compatibleBikes || [])]
        .join(" ")
        .toLowerCase()
        .includes(value("q").trim().toLowerCase()) &&
      ({
        ok: p.stock > 10,
        limited: p.stock > 0 && p.stock <= 10,
        empty: p.stock === 0,
        low: p.stock <= 10,
      }[value("stock")] ??
        true),
  );
  if (inventory) rows.sort((a, b) => a.stock - b.stock);
  const pages = Math.max(1, Math.ceil(rows.length / 12));
  const page = Math.max(1, Math.min(pages, parseInt(value("page"), 10) || 1));
  return (
    <>
      <PageTitle title={inventory ? "Inventory" : "Products"}>
        {inventory
          ? "Lowest quantities first · Edit a product to update stock."
          : "Manage listings, prices and bike compatibility."}
      </PageTitle>
      <section className="admin-panel list-panel">
        <div className="admin-filters">
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search name, SKU or bike"
            value={value("q")}
            onChange={(e) => update("q", e.target.value)}
          />
          {["brand", "category"].map((key) => (
            <select
              key={key}
              aria-label={key}
              value={value(key)}
              onChange={(e) => update(key, e.target.value)}
            >
              <option value="">
                {key === "brand" ? "All brands" : "All categories"}
              </option>
              {[...new Set(products.map((p) => p[key]))].sort().map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          ))}
          <select
            aria-label="Stock status"
            value={value("stock")}
            onChange={(e) => update("stock", e.target.value)}
          >
            <option value="">All stock levels</option>
            <option value="ok">In stock</option>
            <option value="low">Low or out of stock</option>
            <option value="limited">Low stock</option>
            <option value="empty">Out of stock</option>
          </select>
          <button onClick={() => setParams({})}>Reset</button>
        </div>
        <PartsTable rows={rows.slice((page - 1) * 12, page * 12)} />
        <div className="admin-row pagination">
          <span>{rows.length} results</span>
          <button
            disabled={page === 1}
            onClick={() => update("page", page - 1)}
          >
            Previous
          </button>
          {page} / {pages}
          <button
            disabled={page === pages}
            onClick={() => update("page", page + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </>
  );
}
