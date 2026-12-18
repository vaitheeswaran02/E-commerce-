import { useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { Plus } from "lucide-react";
import api from "../../services/api";
export default function AdminCategories() {
  const { products, tree, setBrands, edit } = useOutletContext();
  const [chosen, select] = useState("");
  const [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  const names = [...tree.keys()].sort();
  const brand = chosen || names[0] || "";
  async function save(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const name = (fields.name || brand).trim();
    const category = fields.category?.trim();
    if (!name || (fields.category !== undefined && !category))
      return fail("Enter a name.");
    const matches = (a, b) => a.toLowerCase() === b.toLowerCase();
    if (
      category
        ? [...tree.get(name)].some((v) => matches(v, category))
        : names.some((v) => matches(v, name))
    )
      return fail("This name is already listed.");
    setBusy(true);
    fail("");
    try {
      const { data } = await api.post("/admin/brands", { name, category });
      setBrands((old) => [...old.filter((b) => b.name !== name), data.brand]);
      select(name);
      form.reset();
    } catch (err) {
      fail(err.response?.data?.message || "Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div>
        <h1>Brands & categories</h1>
        <p>Add a bike brand, choose its categories, then add products.</p>
      </div>
      <section className="admin-panel">
        <form className="admin-filters" onSubmit={save}>
          <input
            name="name"
            aria-label="New brand"
            placeholder="New bike brand"
            maxLength={80}
            required
          />
          <button className="admin-primary" disabled={busy}>
            Add brand
          </button>
        </form>
        {brand && (
          <div className="admin-filters">
            <select
              aria-label="Bike brand"
              value={brand}
              disabled={busy}
              onChange={(e) => {
                select(e.target.value);
                fail("");
              }}
            >
              {names.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
            <form key={brand} onSubmit={save}>
              <input
                required
                name="category"
                maxLength={80}
                placeholder="New category"
                aria-label="New category"
              />
              <button className="admin-primary" disabled={busy}>
                Add category
              </button>
            </form>
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
      {brand && (
        <>
          <h2>{brand} categories</h2>
          <div className="admin-categories">
            {[...tree.get(brand)].sort().map((category) => {
              const count = products.filter(
                (p) => p.brand === brand && p.category === category,
              ).length;
              return (
                <section key={category} className="admin-panel">
                  <h2>{category}</h2>
                  <div className="admin-row category-links">
                    <Link
                      to={
                        "/admin/products?" +
                        new URLSearchParams({ brand, category })
                      }
                    >
                      {count} products
                    </Link>
                    <button onClick={() => edit({ brand, category })}>
                      <Plus size={16} />
                      Add product
                    </button>
                  </div>
                </section>
              );
            })}
          </div>
          {!tree.get(brand).size && (
            <p>Add the first category for {brand} above.</p>
          )}
        </>
      )}
    </>
  );
}
