import Wordmark from "../components/Wordmark";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft, ArrowUp, MessageCircle } from "lucide-react";

import { guides } from "./guides";
import { whatsappNumber } from "../services/whatsapp";
const year = new Date().getFullYear();

export function Footer({ onBrowse }) {
  return (
    <footer className="store-footer">
      <div className="wrap">
        <div className="footer-links">
          <div>
            <Link className="logo" to="/">
              <Wordmark />
            </Link>
            <p>Motorcycle parts for everyday rides and weekend rebuilds.</p>
          </div>
          <nav aria-label="Shop">
            <h3>Shop</h3>
            <a
              href="/#parts"
              onClick={
                onBrowse
                  ? (e) => {
                      e.preventDefault();
                      onBrowse();
                    }
                  : undefined
              }
            >
              All parts
            </a>
            <a href="/#categories">Shop by Bikes</a>
            {whatsappNumber && (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Contact Us on WhatsApp"
              >
                <MessageCircle size={16} aria-hidden="true" /> Contact Us
              </a>
            )}
          </nav>
          <nav aria-label="Support">
            <h3>Customer care</h3>
            {["help", "shipping", "returns"].map((id) => (
              <Link key={id} to={"/" + id}>
                {guides[id][0]}
              </Link>
            ))}
          </nav>
          <nav aria-label="Policies">
            <h3>Policies</h3>
            {["privacy", "terms"].map((id) => (
              <Link key={id} to={"/" + id}>
                {guides[id][0]}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          © {year} BikeSpares
          <button onClick={() => window.scrollTo(0, 0)}>
            Back to top <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default function StoreInfo({ id }) {
  const [title, ...sections] = guides[id];
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  return (
    <div className="shop">
      <header>
        <div className="wrap bar">
          <Link className="logo" to="/">
            <Wordmark />
          </Link>
          <Link to="/">
            <ArrowLeft size={17} />
            Back to shop
          </Link>
        </div>
      </header>
      <main className="info-page">
        <div className="kicker">BIKESPARES</div>
        <h1>{title}</h1>
        {sections.map(([heading, copy]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{copy}</p>
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
