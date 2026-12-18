import { catalogueTree } from "../services/catalogue";
import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AdminSidebar from "../admin/components/AdminSidebar";
import AdminNavbar from "../admin/components/AdminNavbar";
import ProductEditor from "../admin/components/ProductEditor";
import api from "../services/api";
import "../admin/admin.css";

export default function AdminLayout() {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const tree = catalogueTree(products, brands);
  const [status, setStatus] = useState("loading");
  const [revision, setRevision] = useState(0);
  const [editor, edit] = useState(null);
  const [notice, setNotice] = useState("");
  const location = useLocation();
  useEffect(() => {
    const controller = new AbortController();
    Promise.all(
      ["/products", "/catalogue"].map((path) =>
        api.get(path, { signal: controller.signal }),
      ),
    )
      .then(([{ data }, catalogue]) => {
        setBrands(catalogue.data.brands);
        if (!Array.isArray(data.products)) throw Error();
        setProducts(data.products);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [revision]);
  function refresh() {
    setStatus("loading");
    setNotice("");
    setRevision((n) => n + 1);
  }
  function saved(part) {
    setProducts((rows) =>
      part.isActive === false
        ? rows.filter((p) => p._id !== part._id)
        : editor._id
          ? rows.map((p) => (p._id === part._id ? part : p))
          : [part, ...rows],
    );
    setNotice(
      part.name +
        (part.isActive === false ? " removed from the store." : " saved."),
    );
    edit(null);
  }
  return (
    <div className="admin-layout">
      <AdminSidebar />
      <div className="admin-main">
        <AdminNavbar refresh={refresh} loading={status === "loading"} />
        <main className="admin-content">
          {notice && (
            <div className="admin-notice" role="status">
              {notice}
              <button onClick={() => setNotice("")}>Dismiss</button>
            </div>
          )}
          {location.pathname === "/admin/developer" ? (
            <Outlet />
          ) : status === "loading" ? (
            <p role="status">Loading inventory…</p>
          ) : status === "error" ? (
            <p role="alert">
              Could not load inventory.{" "}
              <button onClick={refresh}>Try again</button>
            </p>
          ) : (
            <Outlet
              key={location.pathname}
              context={{ products, edit, tree, setBrands }}
            />
          )}
        </main>
      </div>
      {editor && (
        <ProductEditor
          part={editor}
          tree={tree}
          close={() => edit(null)}
          saved={saved}
        />
      )}
    </div>
  );
}
