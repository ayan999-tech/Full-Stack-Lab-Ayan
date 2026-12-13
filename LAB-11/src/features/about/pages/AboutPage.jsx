import { Link } from "react-router-dom";

export default function AboutPage() {
  return (
    <>
      <section className="editorial-banner">
        <div className="container py-5">
          <span className="eyebrow">A little more considered</span>
          <h1 className="h2 text-teal mt-2">Objects with purpose.</h1>
          <p className="lead text-slate">
            Thoughtful essentials for work, home, and everywhere life takes you.
          </p>
        </div>
      </section>
      <section className="section-pad">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <img
                className="about-image"
                src="https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1000&q=86"
                alt="A calm, considered workspace"
                loading="lazy"
              />
            </div>
            <div className="col-lg-6">
              <span className="eyebrow">Our point of view</span>
              <h2 className="text-teal mt-3">
                Good design, made for real life.
              </h2>
              <p className="text-slate mt-3">
                Verdant Market is a place to discover useful objects chosen with
                care. We believe everyday routines can feel calmer when the
                things around us are thoughtfully made and thoughtfully
                selected.
              </p>
              <p className="text-slate">
                This storefront is a local academic demonstration. Its sample
                catalog is stored only in this browser and is not a live store.
              </p>
              <Link className="btn btn-brand mt-2" to="/shop">
                Explore the catalog ↗
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
