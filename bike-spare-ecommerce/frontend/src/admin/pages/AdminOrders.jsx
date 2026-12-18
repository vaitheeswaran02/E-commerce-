import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import api from "../../services/api";
export default function AdminOrders() {
  const { products } = useOutletContext();
  const [orders, setOrders] = useState(null);
  const [error, fail] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/admin/orders", { signal: controller.signal })
      .then(({ data }) => setOrders(data.orders))
      .catch(() => {
        if (!controller.signal.aborted)
          fail("Unable to load orders. Refresh to retry.");
      });
    return () => controller.abort();
  }, []);
  async function save(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const { product, quantity, total, reference } = Object.fromEntries(
      new FormData(form),
    );
    setBusy(true);
    fail("");
    try {
      const { data } = await api.post("/admin/orders", {
        product,
        quantity: Number(quantity),
        reference,
        amountPaise: Math.round(Number(total) * 100),
      });
      setOrders((old) => [data.order, ...old]);
      form.reset();
    } catch (err) {
      fail(err.response?.data?.message || "Unable to record order.");
    } finally {
      setBusy(false);
    }
  }
  async function update(row, status) {
    if (
      !window.confirm(
        "Set " +
          row.reference +
          " to " +
          status +
          "? This updates dashboard totals.",
      )
    )
      return;
    setBusy(true);
    fail("");
    try {
      const { data } = await api.patch("/admin/orders/" + row._id, { status });
      setOrders((old) => old.map((o) => (o._id === row._id ? data.order : o)));
    } catch (err) {
      fail(err.response?.data?.message || "Unable to update order.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div>
        <h1>Orders</h1>
        <p>
          Record confirmed WhatsApp sales here. Each reference represents one
          order for one product. Update stock separately in Inventory.
        </p>
      </div>
      {error && <p role="alert">{error}</p>}
      {orders && (
        <>
          <section className="admin-panel">
            <h2>Record a confirmed order</h2>
            <form className="order-form" onSubmit={save}>
              <label>
                Order reference
                <input
                  required
                  name="reference"
                  maxLength={80}
                  placeholder="Unique receipt ID"
                />
              </label>
              <label>
                Product
                <select name="product" defaultValue="" required>
                  <option value="" disabled>
                    Choose product
                  </option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.name} · {p.sku}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Quantity
                <input
                  required
                  type="number"
                  min="1"
                  name="quantity"
                  defaultValue="1"
                />
              </label>
              <label>
                Agreed total (₹)
                <input
                  type="number"
                  name="total"
                  min="0.01"
                  step="0.01"
                  required
                />
              </label>
              <button disabled={busy} className="admin-primary">
                Record order
              </button>
            </form>
          </section>
          <section className="admin-panel list-panel">
            <div className="admin-row">
              <h2>Order history</h2>
            </div>
            {!orders.length ? (
              <p className="admin-empty">No orders recorded yet.</p>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Reference",
                        "Product",
                        "Qty",
                        "Total",
                        "Status",
                        "Actions",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o._id}>
                        <td>
                          {o.reference}
                          <small>
                            {new Date(o.createdAt).toLocaleDateString("en-IN")}
                          </small>
                        </td>
                        <td>
                          {o.name}
                          <small>{o.sku}</small>
                        </td>
                        <td>{o.quantity}</td>
                        <td>
                          ₹{(o.amountPaise / 100).toLocaleString("en-IN")}
                        </td>
                        <td>{o.status}</td>
                        <td>
                          {o.status === "confirmed" ? (
                            <>
                              <button
                                disabled={busy}
                                onClick={() => update(o, "paid")}
                              >
                                Mark paid
                              </button>{" "}
                              ·{" "}
                              <button
                                disabled={busy}
                                onClick={() => update(o, "cancelled")}
                              >
                                Cancel
                              </button>
                            </>
                          ) : o.status === "paid" ? (
                            <button
                              disabled={busy}
                              onClick={() => update(o, "refunded")}
                            >
                              Mark refunded
                            </button>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
