import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { FaSearch, FaSlidersH, FaRedo, FaPlusCircle, FaHeart } from "react-icons/fa";
import CarCard from "../components/CarCard";
import CarDetailModal from "../components/CarDetailModal";
import { fetchCars, getSavedCarIds, toggleSavedCarId } from "../api/carApi";

const BODY_TYPES = ["All", "SUV", "MPV", "Hatchback", "Sedan"];
const FUEL_TYPES = ["All", "Petrol", "Diesel"];
const TRANSMISSIONS = ["All", "Automatic", "Manual"];

const BUDGET_PRESETS = [
  { id: "all", label: "Any Budget", min: "", max: "" },
  { id: "under-10", label: "Under ₹10L", min: "0", max: "10" },
  { id: "10-25", label: "₹10L – ₹25L", min: "10", max: "25" },
  { id: "25-50", label: "₹25L – ₹50L", min: "25", max: "50" },
  { id: "50-plus", label: "₹50L+", min: "50", max: "" },
];

function Cars() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCar, setSelectedCar] = useState(null);
  const [savedIds, setSavedIds] = useState(() => getSavedCarIds());

  // Filter states initialized from URL query params if present
  const initialBudget = BUDGET_PRESETS.find((b) => b.id === searchParams.get("budget"));
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [bodyType, setBodyType] = useState(searchParams.get("type") || "All");
  const [fuelType, setFuelType] = useState(searchParams.get("fuel") || "All");
  const [transmission, setTransmission] = useState(searchParams.get("transmission") || "All");
  const [minBudget, setMinBudget] = useState(searchParams.get("min") || initialBudget?.min || "");
  const [maxBudget, setMaxBudget] = useState(searchParams.get("max") || initialBudget?.max || "");
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "featured");
  const [onlySaved, setOnlySaved] = useState(false);

  const loadInventory = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchCars();
      setCars(data);
    } catch {
      setError("Could not load car inventory from the API. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchCars()
      .then((data) => {
        if (active) {
          setCars(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load car inventory from the API. Please try again.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleSave = (carId) => {
    const updated = toggleSavedCarId(carId);
    setSavedIds(updated);
  };

  const applyBudgetPreset = (preset) => {
    setMinBudget(preset.min);
    setMaxBudget(preset.max);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setBodyType("All");
    setFuelType("All");
    setTransmission("All");
    setMinBudget("");
    setMaxBudget("");
    setSortBy("featured");
    setOnlySaved(false);
    setSearchParams({});
  };

  const filteredAndSortedCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const min = minBudget !== "" ? Number(minBudget) : null;
    const max = maxBudget !== "" ? Number(maxBudget) : null;

    const filtered = cars.filter((car) => {
      if (onlySaved && !savedIds.includes(car.id)) return false;
      if (bodyType !== "All" && car.bodyType !== bodyType) return false;
      if (fuelType !== "All" && car.fuel !== fuelType) return false;
      if (transmission !== "All" && car.transmission !== transmission) return false;
      if (min !== null && !Number.isNaN(min) && car.priceLakhs < min) return false;
      if (max !== null && !Number.isNaN(max) && car.priceLakhs > max) return false;

      if (q) {
        const haystack = [
          car.name,
          car.brand,
          car.model,
          car.bodyType,
          car.fuel,
          car.transmission,
          car.year,
          car.city,
          car.color,
          `${car.seats} seater`,
          ...(car.features || []),
        ]
          .join(" ")
          .toLowerCase();
        const terms = q.split(/\s+/).filter(Boolean);
        if (!terms.every((term) => haystack.includes(term))) return false;
      }
      return true;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case "price-asc":
        sorted.sort((a, b) => a.priceLakhs - b.priceLakhs);
        break;
      case "price-desc":
        sorted.sort((a, b) => b.priceLakhs - a.priceLakhs);
        break;
      case "year-desc":
        sorted.sort((a, b) => b.year - a.year);
        break;
      case "km-asc":
        sorted.sort((a, b) => a.kmDriven - b.kmDriven);
        break;
      default:
        break;
    }
    return sorted;
  }, [cars, searchQuery, bodyType, fuelType, transmission, minBudget, maxBudget, sortBy, onlySaved, savedIds]);

  const activeFilterCount =
    (bodyType !== "All" ? 1 : 0) +
    (fuelType !== "All" ? 1 : 0) +
    (transmission !== "All" ? 1 : 0) +
    (minBudget !== "" || maxBudget !== "" ? 1 : 0) +
    (searchQuery.trim() !== "" ? 1 : 0) +
    (onlySaved ? 1 : 0);

  return (
    <section className="page marketplace-page">
      <div className="marketplace-header">
        <div>
          <p className="section-tag">BUY VERIFIED CARS</p>
          <h1 className="page-title">AutoHub Live Marketplace</h1>
          <p className="marketplace-subtitle">
            Browse realistic cars fetched from the AutoHub API. Filter by budget, body type
            (SUV, MPV, Hatchback, Sedan), fuel, and transmission — or list your own car for sale.
          </p>
        </div>

        <Link to="/sell" className="primary-btn sell-cta-link">
          <FaPlusCircle aria-hidden="true" /> Sell Your Car
        </Link>
      </div>

      <div className="marketplace-layout">
        <aside className="filters-sidebar" aria-label="Car Filters">
          <search>
            <div className="filters-card">
              <div className="filters-title-row">
                <h2>
                  <FaSlidersH aria-hidden="true" /> Filters
                </h2>
                {activeFilterCount > 0 && (
                  <button type="button" className="reset-link" onClick={resetFilters}>
                    <FaRedo aria-hidden="true" /> Reset ({activeFilterCount})
                  </button>
                )}
              </div>

              <div className="filter-group">
                <label htmlFor="car-search">Search Model, Brand or City</label>
                <div className="search-input-wrap">
                  <FaSearch aria-hidden="true" />
                  <input
                    id="car-search"
                    type="search"
                    placeholder="e.g. Fortuner, Chennai, Kia..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="filter-group">
                <span className="filter-label">Body Type</span>
                <div className="chip-group" role="group" aria-label="Filter by body type">
                  {BODY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={`filter-chip ${bodyType === type ? "active" : ""}`}
                      onClick={() => setBodyType(type)}
                      aria-pressed={bodyType === type}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <span className="filter-label">Budget (₹ Lakhs)</span>
                <div className="chip-group" role="group" aria-label="Budget presets">
                  {BUDGET_PRESETS.map((preset) => {
                    const isActive = minBudget === preset.min && maxBudget === preset.max;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`filter-chip ${isActive ? "active" : ""}`}
                        onClick={() => applyBudgetPreset(preset)}
                        aria-pressed={isActive}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <div className="budget-range-inputs">
                  <div>
                    <label htmlFor="min-budget">Min (₹L)</label>
                    <input
                      id="min-budget"
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="0"
                      value={minBudget}
                      onChange={(e) => setMinBudget(e.target.value)}
                    />
                  </div>
                  <div>
                    <label htmlFor="max-budget">Max (₹L)</label>
                    <input
                      id="max-budget"
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="Any"
                      value={maxBudget}
                      onChange={(e) => setMaxBudget(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="filter-group">
                <span className="filter-label">Fuel Type</span>
                <div className="chip-group" role="group" aria-label="Filter by fuel type">
                  {FUEL_TYPES.map((fuel) => (
                    <button
                      key={fuel}
                      type="button"
                      className={`filter-chip ${fuelType === fuel ? "active" : ""}`}
                      onClick={() => setFuelType(fuel)}
                      aria-pressed={fuelType === fuel}
                    >
                      {fuel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <span className="filter-label">Transmission</span>
                <div className="chip-group" role="group" aria-label="Filter by transmission">
                  {TRANSMISSIONS.map((trans) => (
                    <button
                      key={trans}
                      type="button"
                      className={`filter-chip ${transmission === trans ? "active" : ""}`}
                      onClick={() => setTransmission(trans)}
                      aria-pressed={transmission === trans}
                    >
                      {trans}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filter-group">
                <button
                  type="button"
                  className={`shortlist-filter-btn ${onlySaved ? "active" : ""}`}
                  onClick={() => setOnlySaved((prev) => !prev)}
                  aria-pressed={onlySaved}
                >
                  <FaHeart aria-hidden="true" /> Shortlisted Only ({savedIds.length})
                </button>
              </div>
            </div>
          </search>
        </aside>

        <div className="marketplace-results">
          <div className="results-toolbar">
            <p className="results-count" role="status">
              {loading
                ? "Fetching cars from AutoHub API..."
                : `Showing ${filteredAndSortedCars.length} of ${cars.length} verified cars`}
            </p>

            <div className="sort-control">
              <label htmlFor="sort-cars">Sort by:</label>
              <select
                id="sort-cars"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="year-desc">Year: Newest First</option>
                <option value="km-asc">Kilometers: Lowest First</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="api-error-box" role="alert">
              <p>{error}</p>
              <button type="button" className="primary-btn" onClick={loadInventory}>
                Retry Fetch
              </button>
            </div>
          )}

          {loading ? (
            <div className="cars-grid">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="car-skeleton" aria-hidden="true">
                  <div className="skeleton-img" />
                  <div className="skeleton-body">
                    <div className="skeleton-line wide" />
                    <div className="skeleton-line" />
                    <div className="skeleton-line short" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredAndSortedCars.length === 0 ? (
            <div className="empty-results">
              <h2>No cars match your selected filters</h2>
              <p>Try widening your budget range or clearing a few filters.</p>
              <button type="button" className="primary-btn" onClick={resetFilters}>
                Show All Cars
              </button>
            </div>
          ) : (
            <div className="cars-grid">
              {filteredAndSortedCars.map((car, index) => (
                <CarCard
                  key={car.id}
                  car={car}
                  onSelect={setSelectedCar}
                  isSaved={savedIds.includes(car.id)}
                  onToggleSave={handleToggleSave}
                  priority={index < 2}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <CarDetailModal car={selectedCar} onClose={() => setSelectedCar(null)} />
    </section>
  );
}

export default Cars;
