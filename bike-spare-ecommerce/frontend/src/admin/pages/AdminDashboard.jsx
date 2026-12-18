import { useState, useEffect } from "react";
import api from "../../services/api";
import { Link, useOutletContext } from "react-router-dom";
import { Boxes, Package, TriangleAlert, Tags, ArrowRight } from "lucide-react";
import { PageTitle, PartsTable } from "../components/Catalogue";

export default function AdminDashboard() {
  const { products, tree } = useOutletContext();
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/admin/summary", { signal: controller.signal })
      .then(({ data }) => setSummary(data))
      .catch(() => {
        if (!controller.signal.aborted) setSummary(false);
      });
    return () => controller.abort();
  }, []);
  const categories = new Set([...tree.values()].flatMap((set) => [...set]));
  const low = products
    .filter((p) => p.stock <= 10)
    .sort((a, b) => a.stock - b.stock);
  const empty = low.filter((p) => !p.stock).length;
  const total = products.length;
  const units = products.reduce((n, p) => n + p.stock, 0);
  const brands = [...new Set(products.map((p) => p.brand))]
    .map((brand) => [
      brand,
      products
        .filter((p) => p.brand === brand)
        .reduce((n, p) => n + p.stock, 0),
    ])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const stats = [
    [Package, "Active products", total, "products"],
    [Boxes, "Units in stock", units, "inventory"],
    [TriangleAlert, "Low or out of stock", low.length, "inventory?stock=low"],
    [Tags, "Categories", categories.size, "categories"],
  ];
  const available = total - low.length;
  return (
    <>
      <PageTitle title="Dashboard">
        Inventory overview · Includes sample listings
      </PageTitle>
      <section className="admin-panel business">
        <div className="admin-row">
          <h2>Store activity</h2>
          <Link to="/admin/orders">
            Manage orders <ArrowRight size={16} />
          </Link>
        </div>
        {summary === false ? (
          <p role="alert">Unable to load activity. Refresh to retry.</p>
        ) : !summary ? (
          <p>Loading activity…</p>
        ) : (
          <div className="business-grid">
            {[
              ["Registered customers", summary.customers],
              ["Customers signed in today", summary.signedIn],
              ["Total orders", summary.orders],
              [
                "Total revenue",
                "₹" +
                  summary.revenue.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                  }),
              ],
            ].map(([label, n]) => (
              <div key={label}>
                {label}
                <strong>{n}</strong>
              </div>
            ))}
          </div>
        )}
        <p>
          Unique customer sign-ins today (IST), including new registrations.
          Orders include confirmed and paid sales. Revenue includes paid sales
          only.
        </p>
      </section>
      <div className="admin-stats">
        {stats.map(([Icon, label, value, to]) => (
          <Link key={label} to={"/admin/" + to}>
            <div>
              <Icon size={19} />
              {label}
            </div>
            <strong>{value.toLocaleString("en-IN")}</strong>
            <ArrowRight size={17} />
          </Link>
        ))}
      </div>
      <div className="admin-charts">
        <section className="admin-panel">
          <h2>Top brands by stock</h2>
          <p>Units on hand</p>
          {brands.length ? (
            brands.map(([brand, n]) => (
              <Link
                key={brand}
                className="stock-bar"
                to={"/admin/products?brand=" + encodeURIComponent(brand)}
              >
                <span>{brand}</span>
                <i>
                  <b style={{ width: (100 * n) / (brands[0][1] || 1) + "%" }} />
                </i>
                <strong>{n}</strong>
              </Link>
            ))
          ) : (
            <p>No brands yet.</p>
          )}
        </section>
        <section className="admin-panel">
          <h2>Stock levels</h2>
          <p>Low stock starts at 10 units or fewer</p>
          <div className="stock-chart">
            <div
              className="stock-ring"
              aria-hidden="true"
              style={{
                "--good": (100 * available) / (total || 1) + "%",
                "--low": (100 * (total - empty)) / (total || 1) + "%",
              }}
            >
              <div>
                <strong>{total}</strong>Products
              </div>
            </div>
            <div>
              {[
                ["In stock", available, "ok"],
                ["Low stock", low.length - empty, "limited"],
                ["Out of stock", empty, "empty"],
              ].map(([label, n, key]) => (
                <Link key={key} to={"/admin/inventory?stock=" + key}>
                  <i />
                  {label}
                  <strong>{n}</strong>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
      <section className="admin-panel list-panel">
        <div className="admin-row">
          <h2>Needs restocking</h2>
          <Link to="/admin/inventory?stock=low">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        {low.length ? (
          <PartsTable rows={low.slice(0, 5)} />
        ) : (
          <p className="admin-empty">No products at or below 10 units.</p>
        )}
      </section>
    </>
  );
}
