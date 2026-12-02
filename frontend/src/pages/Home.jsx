import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaSearch, FaCarSide, FaArrowRight } from "react-icons/fa";
import CarCard from "../components/CarCard";
import CarDetailModal from "../components/CarDetailModal";
import { fetchCars } from "../api/carApi";

const BODY_CATEGORIES = [
  { type: "SUV", tagline: "Commanding road presence & off-road capability" },
  { type: "MPV", tagline: "Spacious 6 & 7-seater family comfort" },
  { type: "Hatchback", tagline: "Agile city driving & high fuel efficiency" },
  { type: "Sedan", tagline: "Refined executive comfort & highway stability" },
];

function Home() {
  const navigate = useNavigate();
  const [quickBudget, setQuickBudget] = useState("all");
  const [quickType, setQuickType] = useState("All");
  const [quickFuel, setQuickFuel] = useState("All");
  const [featuredCars, setFeaturedCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);

  useEffect(() => {
    fetchCars()
      .then((list) => setFeaturedCars(list.slice(0, 4)))
      .catch(() => setFeaturedCars([]));
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (quickType !== "All") params.set("type", quickType);
    if (quickFuel !== "All") params.set("fuel", quickFuel);
    if (quickBudget !== "all") params.set("budget", quickBudget);
    navigate(`/cars?${params.toString()}`);
  };

  return (
    <>
      <section className="hero">
        <div className="hero-overlay">
          <p className="mini-title">BUY &amp; SELL VERIFIED PRE-OWNED CARS</p>

          <h1>
            Drive Your Dream <span>With Confidence</span>
          </h1>

          <p className="hero-text">
            Sudharsun AutoHub connects car buyers and sellers with verified SUV, MPV,
            Hatchback, and Sedan listings, transparent specs, and realistic pricing.
          </p>

          <div className="hero-buttons">
            <button
              type="button"
              className="primary-btn"
              onClick={() => navigate("/cars")}
            >
              Buy a Car
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => navigate("/sell")}
            >
              Sell Your Car
            </button>
          </div>

          <search className="hero-finder-wrap">
            <form className="hero-finder" onSubmit={handleQuickSearch}>
              <div className="finder-field">
                <label htmlFor="hf-budget">Your Budget</label>
                <select
                  id="hf-budget"
                  value={quickBudget}
                  onChange={(e) => setQuickBudget(e.target.value)}
                >
                  <option value="all">Any Budget</option>
                  <option value="under-10">Under ₹10 Lakhs</option>
                  <option value="10-25">₹10L – ₹25 Lakhs</option>
                  <option value="25-50">₹25L – ₹50 Lakhs</option>
                  <option value="50-plus">₹50 Lakhs+</option>
                </select>
              </div>

              <div className="finder-field">
                <label htmlFor="hf-type">Body Type</label>
                <select
                  id="hf-type"
                  value={quickType}
                  onChange={(e) => setQuickType(e.target.value)}
                >
                  <option value="All">All Body Types</option>
                  <option value="SUV">SUV</option>
                  <option value="MPV">MPV</option>
                  <option value="Hatchback">Hatchback</option>
                  <option value="Sedan">Sedan</option>
                </select>
              </div>

              <div className="finder-field">
                <label htmlFor="hf-fuel">Fuel Type</label>
                <select
                  id="hf-fuel"
                  value={quickFuel}
                  onChange={(e) => setQuickFuel(e.target.value)}
                >
                  <option value="All">Petrol &amp; Diesel</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>

              <button type="submit" className="primary-btn finder-submit">
                <FaSearch aria-hidden="true" /> Find Cars
              </button>
            </form>
          </search>

          <div className="hero-stats">
            <div>
              <h2>500+</h2>
              <p>Cars Sold</p>
            </div>
            <div>
              <h2>4.9★</h2>
              <p>Customer Rating</p>
            </div>
            <div>
              <h2>16+</h2>
              <p>Live API Listings</p>
            </div>
          </div>
        </div>
      </section>

      <section className="page home-categories">
        <p className="section-tag">EXPLORE BY BODY TYPE</p>
        <h2 className="home-section-title">Choose the Style That Fits Your Drive</h2>

        <div className="category-grid">
          {BODY_CATEGORIES.map((cat) => (
            <Link
              key={cat.type}
              to={`/cars?type=${cat.type}`}
              className="category-card"
            >
              <FaCarSide className="category-icon" aria-hidden="true" />
              <h3>{cat.type}</h3>
              <p>{cat.tagline}</p>
              <span className="category-link">
                Browse {cat.type}s <FaArrowRight aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {featuredCars.length > 0 && (
        <section className="page home-featured">
          <div className="featured-header">
            <div>
              <p className="section-tag">LIVE INVENTORY</p>
              <h2 className="home-section-title">Featured Cars Ready to Drive</h2>
            </div>
            <Link to="/cars" className="secondary-dark-btn">
              View All Cars <FaArrowRight aria-hidden="true" />
            </Link>
          </div>

          <div className="cars-grid">
            {featuredCars.map((car, index) => (
              <CarCard
                key={car.id}
                car={car}
                onSelect={setSelectedCar}
                priority={index === 0}
              />
            ))}
          </div>
        </section>
      )}

      <CarDetailModal car={selectedCar} onClose={() => setSelectedCar(null)} />
    </>
  );
}

export default Home;
