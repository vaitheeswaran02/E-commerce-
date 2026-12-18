import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import api from "../../services/api";
const split = (value) =>
  value
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export default function ProductEditor({ part, tree, close, saved }) {
  const [brand, setBrand] = useState(part.brand || "");
  const dialog = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [remove, setRemove] = useState(false);
  useEffect(() => {
    
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(e) {
    
    e.preventDefault();
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      if (remove) {
        await api.delete("/products/" + part._id);
        saved({ ...part, isActive: false });
        return;
      }
      const body = {
        ...values,
        stock: Number(values.stock),
        price: Number(values.price),
        compatibleBikes: split(values.compatibleBikes),
        images: values.images
          .split(/\r?\n/)
          .map((v) => v.trim())
          .filter(Boolean),
      };
      const { data } = part._id
        ? await api.put("/products/" + part._id, body)
        : await api.post("/products", body);
      saved(data.product);
    } catch (err) {
      
      setError(
        err.response?.data?.message ||
          "Could not save changes. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      className="admin-editor"
      aria-labelledby="editor-title"
      onCancel={(e) => (busy ? e.preventDefault() : close())}
    >
      <form onSubmit={submit}>
        <div className="admin-row">
          <h2 id="editor-title">
            {remove
              ? "Remove product?"
              : part._id
                ? "Edit product"
                : "Add product"}
          </h2>
          <button
            type="button"
            disabled={busy}
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {remove && (
          <p>{part.name} will disappear from the store and active inventory.</p>
        )}
        <fieldset hidden={remove} disabled={busy || remove}>
          <label className="full">
            Product name
            <input name="name" defaultValue={part.name} required />
          </label>
          <label>
            Bike brand
            <select
              required
              name="brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            >
              <option value="">Choose brand</option>
              {[...tree.keys()].sort().map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          <label>
            Category
            <select
              key={brand}
              required
              name="category"
              defaultValue={brand === part.brand ? part.category : ""}
            >
              <option value="">Choose category</option>
              {[...(tree.get(brand) || [])].sort().map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {brand && !tree.get(brand)?.size && (
            <p className="full">
              Add a category for this brand in Categories first.
            </p>
          )}
          {["sku", "stock", "price"].map((field) => (
            <label key={field}>
              {
                {
                  sku: "SKU",
                  brand: "Bike brand",
                  category: "Category",
                  stock: "Stock quantity",
                  price: "Selling price (₹)",
                }[field]
              }
              <input
                name={field}
                required
                type={["price", "stock"].includes(field) ? "number" : "text"}
                min="0"
                step={field === "price" ? "0.01" : "1"}
                defaultValue={part[field]}
              />
            </label>
          ))}

          <label>
            Compatible bikes
            <input
              name="compatibleBikes"
              placeholder="Separate with commas"
              defaultValue={part.compatibleBikes?.join(", ")}
            />
          </label>
          <label className="full">
            Description
            <textarea
              name="description"
              rows="3"
              required
              defaultValue={part.description}
            />
          </label>
          <label className="full">
            Image URLs · one per line
            <textarea
              name="images"
              rows="2"
              defaultValue={part.images?.join("\n")}
            />
          </label>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        <div className="admin-row">
          {part._id && !remove && (
            <button
              type="button"
              className="remove"
              disabled={busy}
              onClick={() => {
                setError("");
                setRemove(true);
              }}
            >
              Remove
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => (remove ? setRemove(false) : close())}
          >
            Cancel
          </button>
          <button className="admin-primary" disabled={busy}>
            {busy ? "Saving…" : remove ? "Confirm removal" : "Save product"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
