import Wordmark from "../components/Wordmark";
import { catalogueTree } from "../services/catalogue";
import { whatsappNumber } from "../services/whatsapp";
import Hero from "../components/Hero";
import { Footer } from "./StoreInfo";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShoppingCart,
  Star,
  UserRound,
  ArrowRight,
  Tags,
  LayoutGrid,
  ArrowUpDown,
  ChevronDown,
  Package,
  X,
  ChevronRight,
  Motorbike,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const featuredBrands = ["Royal Enfield", "Bajaj", "Yamaha", "KTM"];
const defaultBrands = [
  "Bajaj",
  "Hero",
  "Honda",
  "Suzuki",
  "TVS",
  "Yamaha",
  "Mahindra",
  "KTM",
  "Royal Enfield",
  "Jawa",
  "Triumph",
];
const defaultGroups = [
  "Brakes",
  "Silencer",
  "Engine",
  "Lubricants",
  "Transmission",
  "Suspension",
  "Indicators and Headlight",
  "Body Parts",
];
const categoryLabel = (name) => (name === "Lubricants" ? "Lubrication" : name);
function FilterField({ icon: Icon, label, value, onChange, children }) {
  return (
    <label className="filter-field">
      <Icon className="filter-icon" size={20} aria-hidden="true" />
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {children}
      </select>
      <ChevronDown className="filter-arrow" size={16} aria-hidden="true" />
    </label>
  );
}
const money = (value) =>
  value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
  });
function CardDetails({ part }) {
  const sample = part.sku?.startsWith("DEMO-");
  const description = sample
    ? part.description
        .replace(/^Sample listing\. /, "")
        .split(" Image, fitment")[0]
    : part.description;
  const rating = part.rating ?? (sample ? 4.5 : null);
  const previous =
    part.originalPrice ?? (sample ? Math.round(part.price * 1.25) : null);
  return (
    <>
      <p className="card-description">{description}</p>
      <div className="card-rating">
        <span className="stars" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <span key={i}>
              <Star size={15} />
              <span
                style={{
                  width: Math.min(1, Math.max(0, rating - i)) * 100 + "%",
                }}
              >
                <Star size={15} fill="currentColor" />
              </span>
            </span>
          ))}
        </span>
        {rating > 0 ? rating.toFixed(1) + " / 5" : "No ratings yet"}
      </div>
      <div className="card-prices">
        {previous > part.price && (
          <del aria-label={"Original price " + money(previous)}>
            {money(previous)}
          </del>
        )}
        <strong>{money(part.price)}</strong>
      </div>
    </>
  );
}
function Photo({ part }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="photo">
      {part.images?.[0] && !failed ? (
        <img
          alt={part.name}
          src={part.images[0]}
          onError={() => setFailed(true)}
        />
      ) : (
        <Package size={52} />
      )}
    </div>
    
  );
}
function PurchaseReview({ part }) {
  const [quantity, setQuantity] = useState(1);
  const sample = part.sku?.startsWith("DEMO-");
  const total = money(part.price * quantity);
  const message = [
    "Hi BikeSpares, I’m interested in " + part.name + " (" + part.sku + ").",
    "Quantity: " + quantity,
    (sample ? "Sample subtotal: " : "Listed subtotal: ") + total,
    "Please confirm fitment, availability, delivery charges and the final price.",
  ].join("\n");
  return (
    <>
      <h2>Review your request</h2>
      <Photo part={part} />
      <h3>{part.name}</h3>
      <small>
        {part.sku} · {money(part.price)} each
      </small>
      {sample && (
        <p>
          Sample listing. Confirm the actual price and fitment with the seller.
        </p>
      )}
      <div className="line">
        Quantity
        <div>
          <button
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity(quantity - 1)}
          >
            −
          </button>
          {quantity}
          <button
            aria-label="Increase quantity"
            disabled={quantity >= part.stock}
            onClick={() => setQuantity(quantity + 1)}
          >
            +
          </button>
        </div>
      </div>
      <h3 aria-live="polite">Subtotal {total}</h3>
      <p>
        Send the prepared message in WhatsApp to confirm availability, delivery
        and payment. No order or payment is made here.
      </p>
      <a
        className="cta"
        href={
          "https://wa.me/" +
          whatsappNumber +
          "?text=" +
          encodeURIComponent(message)
        }
        target="_blank"
        rel="noopener noreferrer"
      >
        Continue to WhatsApp <ArrowRight size={18} />
      </a>
    </>
  );
}
function Modal({ close, children }) {
  const ref = useRef();
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <button className="close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </section>
    </dialog>
  );
}
export default function Home() {
  const { user, isAdmin, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [customBrands, setCustomBrands] = useState([]);
  const [status, setStatus] = useState("loading");
  const [attempt, retry] = useState(0);
  const [catalogue, setCatalogue] = useState(
    () => window.location.hash === "#parts",
  );
  const [category, choose] = useState("");
  const [selectedBrand, selectBrand] = useState("");
  const [brand, setBrand] = useState("");
  const [bike, setBike] = useState("");
  const [sort, setSort] = useState("");
  const [account, setAccount] = useState(false);
  const [panel, open] = useState(null);
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("bike-cart")) || {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    localStorage.setItem("bike-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/catalogue", { signal: controller.signal })
      .then(({ data }) => setCustomBrands(data.brands))
      .catch(() => {});
    api
      .get("/products", { signal: controller.signal })
      .then(({ data }) => {
        if (!Array.isArray(data.products)) throw Error();
        setProducts(data.products);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);
  const tree = catalogueTree(products, customBrands);
  const brands = [
    ...new Set([
      ...defaultBrands,
      ...customBrands.map((b) => b.name),
      ...products.map((p) => p.brand),
    ]),
  ];
  const groups = [...(tree.get(selectedBrand) || [])].sort(
    (a, b) =>
      (defaultGroups.indexOf(a) + 1 || 99) -
      (defaultGroups.indexOf(b) + 1 || 99),
  );
  function tileImage(name) {
    const standard = selectedBrand
      ? [...defaultGroups, "Filters", "Electrical"]
      : defaultBrands;
    if (standard.includes(name))
      return (
        "/" +
        (selectedBrand ? "parts" : "bikes") +
        "/" +
        name.toLowerCase().replaceAll(" ", "-") +
        ".jpg"
      );
    if (!selectedBrand) return null;
    return products.find(
      (p) =>
        p.brand === selectedBrand &&
        p.category === name &&
        p.images?.length,
    )?.images[0];
  }
  const bikes = [
    ...new Set(
      products
        .filter((p) => !brand || p.brand === brand)
        .flatMap((p) => p.compatibleBikes || []),
    ),
  ].sort();
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const featured = featuredBrands
    .map((name) =>
      products.find(
        (p) => p.brand === name && p.category === "Silencer" && p.stock > 0,
      ),
    )
    .filter(Boolean);
  const results = catalogue
    ? products.filter(
        (p) =>
          (!category || category === p.category) &&
          (!brand || brand === p.brand) &&
          (!bike || p.compatibleBikes?.includes(bike)),
      )
    : featured;
  if (catalogue && sort)
    results.sort((a, b) =>
      sort === "low" ? a.price - b.price : b.price - a.price,
    );
  const items = products.filter((p) => cart[p._id] > 0);
  const count = items.reduce((n, p) => n + cart[p._id], 0);
  function change(p, delta) {
    setCart((old) => ({
      ...old,
      [p._id]: Math.max(0, Math.min(p.stock, (old[p._id] || 0) + delta)),
    }));
  }
  function showBrand(value) {
    setCatalogue(false);
    selectBrand(value);
    setBrand(value);
    setBike("");
    choose("");
    const target = document.getElementById("categories");
    target.focus({ preventScroll: true });
    target.scrollIntoView();
  }
  function browse(value = "", manufacturer = "") {
    setCatalogue(true);
    choose(value);
    setBrand(manufacturer);
    setBike("");
    const target = document.getElementById("parts");
    target.focus({ preventScroll: true });
    target.scrollIntoView();
  }
  function purchaseActions(p) {
    const full = (cart[p._id] || 0) >= p.stock;
    return (
      <div className="purchase-actions">
        <button
          className="cta buy-now"
          disabled={!p.stock}
          onClick={() => open({ purchase: p })}
        >
          Buy Now
        </button>
        <button
          className="cta"
          disabled={full}
          onClick={() => {
            change(p, 1);
            open("cart");
          }}
        >
          <ShoppingCart size={17} />
          {!p.stock
            ? "Out of stock"
            : full
              ? "Stock limit reached"
              : "Add to cart"}
        </button>
      </div>
    );
  }
  return (
    <div className="shop">
      <header>
        <div className="wrap bar">
          <a className="logo" href="/">
            <Wordmark />
          </a>
          {user ? (
            <div
              className="account-menu"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget))
                  setAccount(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setAccount(false);
                  e.currentTarget.firstElementChild.focus();
                }
              }}
            >
              <button
                aria-expanded={account}
                onClick={() => setAccount(!account)}
              >
                <UserRound size={21} />
                Account
              </button>
              {account && (
                <div>
                  {isAdmin && <Link to="/admin">Admin dashboard</Link>}
                  <button
                    onClick={() => {
                      setAccount(false);
                      logout();
                    }}
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login">
              <UserRound size={21} />
              Account
            </Link>
          )}
          <button onClick={() => open("cart")}>
            <ShoppingCart size={22} />
            Cart <b>{count}</b>
          </button>
        </div>
      </header>
      <main>
        <Hero browse={browse} />
        <section id="categories" tabIndex={-1} className="wrap categories">
          {selectedBrand && (
            <button className="switch-bike" onClick={() => showBrand("")}>
              <ChevronRight size={16} />
              Change bike
            </button>
          )}
          <div className="heading">
            <h2>
              {selectedBrand ? (
                <>
                  Shop by Category <span>· {selectedBrand}</span>
                </>
              ) : (
                "Shop by Bikes"
              )}
            </h2>
            <button onClick={() => browse("", selectedBrand)}>
              {selectedBrand
                ? "All " + selectedBrand + " parts"
                : "View all parts"}
              <ChevronRight size={17} />
            </button>
          </div>
          <div
            className={selectedBrand ? "tiles parts-tiles" : "tiles bike-tiles"}
          >
            {selectedBrand && !groups.length && (
              <p>No categories available yet.</p>
            )}
            {(selectedBrand ? groups : brands).map((name) => (
              <button
                key={name}
                onClick={() =>
                  selectedBrand ? browse(name, selectedBrand) : showBrand(name)
                }
              >
                <span className="tile-image">
                  {tileImage(name) ? (
                    <img
                      src={tileImage(name)}
                      alt=""
                      loading="lazy"
                      width="512"
                      height="512"
                    />
                  ) : (
                    <Motorbike size={64} aria-hidden="true" />
                  )}
                  <span className="tile-action" aria-hidden="true">
                    {selectedBrand ? "Shop now" : "View parts"}{" "}
                    <ArrowRight size={17} />
                  </span>
                </span>
                <span className="tile-title">
                  {categoryLabel(name)}
                  <ChevronRight size={18} aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        </section>
        <section
          id="parts"
          tabIndex={-1}
          className={catalogue ? "wrap" : "wrap featured"}
        >
          {catalogue ? (
            <>
              {" "}
              <button
                className="switch-bike"
                onClick={() => {
                  setCatalogue(false);
                  setSort("");
                }}
              >
                {" "}
                <ChevronRight size={16} /> Back to top products
              </button>
              <div className="heading">
                <h2>
                  {brand && brand + " · "}
                  {categoryLabel(category) || "All parts"}
                </h2>
                <button
                  onClick={() => {
                    browse();
                    setSort("");
                  }}
                >
                  Clear filters
                </button>
              </div>
              <div className="filters">
                <FilterField
                  icon={Tags}
                  label="Bike brand"
                  value={brand}
                  onChange={(value) => {
                    setBrand(value);
                    setBike("");
                  }}
                >
                  <option value="">All brands</option>
                  {[...new Set(products.map((p) => p.brand))]
                    .sort()
                    .map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                </FilterField>
                <FilterField
                  icon={LayoutGrid}
                  label="Category"
                  value={category}
                  onChange={choose}
                >
                  <option value="">All categories</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {categoryLabel(c)}
                    </option>
                  ))}
                </FilterField>
                <FilterField
                  icon={Motorbike}
                  label="Bike model"
                  value={bike}
                  onChange={setBike}
                >
                  <option value="">All bike models</option>
                  {bikes.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </FilterField>
                <FilterField
                  icon={ArrowUpDown}
                  label="Sort parts"
                  value={sort}
                  onChange={setSort}
                >
                  <option value="">Newest first</option>
                  <option value="low">Price: low to high</option>
                  <option value="high">Price: high to low</option>
                </FilterField>
              </div>
            </>
          ) : (
            <div className="heading">
              <div>
                <div className="kicker">EXHAUST SILENCERS</div>
                <h2>Top Products</h2>
              </div>
              <button onClick={() => browse("Silencer")}>
                All silencers <ChevronRight size={17} />
              </button>
            </div>
          )}{" "}
          {status === "loading" ? (
            <p>Loading parts…</p>
          ) : status === "error" ? (
            <p role="alert">
              Couldn’t load the catalogue.{" "}
              <button
                onClick={() => {
                  setStatus("loading");
                  retry(attempt + 1);
                }}
              >
                Try again
              </button>
            </p>
          ) : !results.length ? (
            <p>
              {!catalogue
                ? "No featured silencers are available right now."
                : products.length
                  ? "No matching parts. Try another model or clear the filters."
                  : "No parts are available yet."}
            </p>
          ) : (
            <div className="grid">
              {results.map((p) => (
                <article key={p._id}>
                  <button onClick={() => open(p)}>
                    <Photo part={p} />
                    {!catalogue && (
                      <span className="pick-brand">{p.brand}</span>
                    )}
                    <small>
                      {catalogue ? p.brand : "Exhaust silencer"}{" "}
                      {p.sku?.startsWith("DEMO-") && " · Sample"}
                    </small>
                    <h3>
                      {catalogue
                        ? p.name
                        : p.name.replace(/ Exhaust Silencer$/, "")}
                    </h3>
                  </button>
                  <CardDetails part={p} />
                  {purchaseActions(p)}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer onBrowse={browse} />
      {panel && (
        <Modal close={() => open(null)}>
          {panel.purchase ? (
            <PurchaseReview part={panel.purchase} />
          ) : panel === "cart" ? (
            <>
              <h2>Your cart ({count})</h2>
              {status !== "ready" ? (
                <p>
                  Inventory is unavailable. Check the catalogue and try again.
                </p>
              ) : !count ? (
                <p>Your cart is empty.</p>
              ) : (
                <>
                  {items.map((p) => (
                    <div className="line" key={p._id}>
                      <strong>{p.name}</strong>
                      <div>
                        <button
                          aria-label={"Decrease " + p.name}
                          onClick={() => change(p, -1)}
                        >
                          −
                        </button>
                        {cart[p._id]}
                        <button
                          aria-label={"Increase " + p.name}
                          disabled={cart[p._id] >= p.stock}
                          onClick={() => change(p, 1)}
                        >
                          +
                        </button>
                      </div>
                      {money(p.price * cart[p._id])}
                      {cart[p._id] > p.stock && (
                        <small>Only {p.stock} available</small>
                      )}
                    </div>
                  ))}
                  <h3>
                    Subtotal{" "}
                    {money(
                      items.reduce((n, p) => n + p.price * cart[p._id], 0),
                    )}
                  </h3>
                  <p>Saved on this device. Online checkout is unavailable.</p>
                </>
              )}
              <button className="cta" onClick={() => open(null)}>
                Continue shopping
              </button>
            </>
          ) : (
            <>
              <Photo part={panel} />
              <small>
                {panel.brand} · {panel.sku}
              </small>
              <h2>{panel.name}</h2>
              <p>{panel.description}</p>
              <p>
                {panel.sku?.startsWith("DEMO-") ? "Example model: " : "Fits: "}
                {panel.compatibleBikes?.join(", ") ||
                  "Check fitment before buying"}
              </p>
              <strong>
                {money(panel.price)} · {panel.stock} in stock
              </strong>
              {purchaseActions(panel)}
            </>
          )}
        </Modal>
      )}
    </div>
  );
}
