import { Link } from "react-router-dom";
import { IMAGE_FALLBACK } from "../../../config/assets.js";

export function HeroBanner() {
  return (
    <section className="hero">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="eyebrow">Curated for your everyday</span>
            <h1 className="mt-3">
              Objects with <span>purpose.</span>
            </h1>
            <p className="mt-4 mb-4">
              Thoughtful essentials for work, home, and everywhere life takes
              you. Meet the pieces that make ordinary routines feel considered.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <Link to="/shop" className="btn btn-mint">
                Shop the collection ↗
              </Link>
              <Link
                to="/new-arrivals"
                className="btn btn-outline-light rounded-pill px-4 py-3 fw-bold"
              >
                Explore new arrivals
              </Link>
            </div>
            <div className="row g-3 mt-5">
              <div className="col-4">
                <strong className="d-block fs-5">Thoughtfully</strong>
                <small className="text-white-50">Chosen pieces</small>
              </div>
              <div className="col-4">
                <strong className="d-block fs-5">Everyday</strong>
                <small className="text-white-50">Useful objects</small>
              </div>
              <div className="col-4">
                <strong className="d-block fs-5">01</strong>
                <small className="text-white-50">Considered edit</small>
              </div>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="hero-art">
              <img
                src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1100&q=88"
                alt="Warm modern workspace with curated desk accessories"
                fetchPriority="high"
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = IMAGE_FALLBACK;
                }}
              />
              <span className="hero-sticker">
                NEW
                <br />
                SEASON
                <br />
                EDIT
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
