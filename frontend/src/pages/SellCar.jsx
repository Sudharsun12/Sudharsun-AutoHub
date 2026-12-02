import { useState } from "react";
import { Link } from "react-router-dom";
import { FaCar, FaCheckCircle, FaCloudDownloadAlt, FaArrowRight } from "react-icons/fa";
import {
  BODY_TYPE_PHOTO_PRESETS,
  FALLBACK_CAR_IMAGE,
  estimateCarPrice,
  fetchModelsForMake,
  saveSellerCar,
} from "../api/carApi";

const POPULAR_BRANDS = [
  "Toyota",
  "Hyundai",
  "Mahindra",
  "Tata",
  "Kia",
  "Honda",
  "Volkswagen",
  "Skoda",
  "BMW",
  "Mercedes-Benz",
  "Audi",
  "Suzuki",
];

function SellCar() {
  const [form, setForm] = useState({
    brand: "",
    model: "",
    bodyType: "SUV",
    fuel: "Petrol",
    transmission: "Automatic",
    year: "2022",
    priceLakhs: "",
    kmDriven: "",
    engine: "",
    power: "",
    mileage: "",
    seats: "5",
    ownership: "1st Owner",
    city: "",
    color: "",
    image: BODY_TYPE_PHOTO_PRESETS.SUV[0].url,
    features: "",
    description: "",
    sellerName: "",
    sellerPhone: "",
  });

  const [apiModels, setApiModels] = useState([]);
  const [fetchingModels, setFetchingModels] = useState(false);
  const [modelStatus, setModelStatus] = useState("");
  const [priceEstimate, setPriceEstimate] = useState(null);
  const [estimating, setEstimating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCar, setSubmittedCar] = useState(null);

  const handleEstimatePrice = async () => {
    setEstimating(true);
    try {
      const est = await estimateCarPrice({
        brand: form.brand,
        bodyType: form.bodyType,
        year: Number(form.year || 2022),
        kmDriven: Number(form.kmDriven || 25000),
        fuel: form.fuel,
        transmission: form.transmission,
        priceLakhs: form.priceLakhs ? Number(form.priceLakhs) : null,
      });
      setPriceEstimate(est);
    } catch {
      setPriceEstimate(null);
    } finally {
      setEstimating(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "bodyType") {
        const presets = BODY_TYPE_PHOTO_PRESETS[value] || BODY_TYPE_PHOTO_PRESETS.SUV;
        next.image = presets[0].url;
        if (value === "MPV" && prev.seats === "5") {
          next.seats = "7";
        }
      }
      return next;
    });
  };

  const handleFetchModels = async (brandOverride) => {
    const targetBrand = (brandOverride ?? form.brand).trim();
    if (!targetBrand) {
      setModelStatus("Enter a brand first (e.g. Toyota, Hyundai, BMW) to fetch models.");
      return;
    }
    setFetchingModels(true);
    setModelStatus(`Fetching ${targetBrand} models from NHTSA Vehicle API...`);
    try {
      const models = await fetchModelsForMake(targetBrand);
      setApiModels(models);
      if (models.length > 0) {
        setModelStatus(`Loaded ${models.length} verified ${targetBrand} models from NHTSA API.`);
      } else {
        setModelStatus(`No NHTSA models found for "${targetBrand}". You can type any model manually.`);
      }
    } catch {
      setModelStatus("Could not reach NHTSA API right now — type your model name manually.");
    } finally {
      setFetchingModels(false);
    }
  };

  const handleBlurField = (e) => {
    const el = e.target;
    if (!el.matches("input, select, textarea")) return;
    const isValid = el.validity.valid;
    el.setAttribute("aria-invalid", isValid ? "false" : "true");
    const errId = el.dataset.error;
    if (errId) {
      const base = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errId);
      if (!isValid) base.push(errId);
      if (base.length) el.setAttribute("aria-describedby", base.join(" "));
      else el.removeAttribute("aria-describedby");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formEl = e.currentTarget;
    if (!formEl.checkValidity()) {
      const invalidFields = formEl.querySelectorAll(":invalid");
      invalidFields.forEach((f) => f.setAttribute("aria-invalid", "true"));
      invalidFields[0]?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const created = await saveSellerCar(form);
      setSubmittedCar(created);
    } finally {
      setSubmitting(false);
    }
  };

  const presetsForBody =
    BODY_TYPE_PHOTO_PRESETS[form.bodyType] || BODY_TYPE_PHOTO_PRESETS.SUV;

  if (submittedCar) {
    return (
      <section className="page sell-page">
        <div className="sell-success-card" role="status">
          <FaCheckCircle className="success-icon" aria-hidden="true" />
          <h1>Your Car Is Now Live on AutoHub!</h1>
          <p>
            <strong>{submittedCar.name}</strong> ({submittedCar.year} • {submittedCar.bodyType} •{" "}
            {submittedCar.fuel} • {submittedCar.transmission}) has been published at{" "}
            <strong>{submittedCar.priceDisplay}</strong>.
          </p>
          <div className="sell-success-preview">
            <img
              src={submittedCar.image}
              alt={submittedCar.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_CAR_IMAGE;
              }}
            />
          </div>
          <div className="sell-success-actions">
            <Link to="/cars" className="primary-btn">
              View in Marketplace <FaArrowRight aria-hidden="true" />
            </Link>
            <button
              type="button"
              className="secondary-dark-btn"
              onClick={() => setSubmittedCar(null)}
            >
              List Another Car
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="page sell-page">
      <div className="sell-header">
        <p className="section-tag">SELLER PORTAL</p>
        <h1 className="page-title">Sell Your Car on Your Budget</h1>
        <p className="marketplace-subtitle">
          List your SUV, MPV, Hatchback, or Sedan directly to verified buyers. Fetch real vehicle
          models from the NHTSA Vehicle API and choose realistic photos or paste your own.
        </p>
      </div>

      <form className="sell-form" onSubmit={handleSubmit} onBlur={handleBlurField} noValidate>
        <fieldset className="form-section">
          <legend>1. Vehicle Identity &amp; Category</legend>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="sell-brand">Car Brand / Make *</label>
              <div className="brand-fetch-row">
                <input
                  id="sell-brand"
                  name="brand"
                  type="text"
                  list="popular-brands"
                  required
                  placeholder="e.g. Toyota, Hyundai, BMW"
                  value={form.brand}
                  onChange={handleChange}
                  data-error="err-brand"
                />
                <button
                  type="button"
                  className="fetch-api-btn"
                  onClick={() => handleFetchModels()}
                  disabled={fetchingModels}
                >
                  <FaCloudDownloadAlt aria-hidden="true" />{" "}
                  {fetchingModels ? "Loading..." : "Fetch Models"}
                </button>
              </div>
              <datalist id="popular-brands">
                {POPULAR_BRANDS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
              <div id="err-brand" className="error-msg">
                Error: Please enter a car brand or make.
              </div>
              {modelStatus && <span className="api-hint">{modelStatus}</span>}
            </div>

            <div className="field">
              <label htmlFor="sell-model">Model &amp; Variant *</label>
              <input
                id="sell-model"
                name="model"
                type="text"
                list="api-models-list"
                required
                placeholder="e.g. Creta SX(O) or Fortuner Legender"
                value={form.model}
                onChange={handleChange}
                data-error="err-model"
              />
              <datalist id="api-models-list">
                {apiModels.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
              <div id="err-model" className="error-msg">
                Error: Please enter the car model name.
              </div>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field">
              <label htmlFor="sell-body">Body Type *</label>
              <select
                id="sell-body"
                name="bodyType"
                required
                value={form.bodyType}
                onChange={handleChange}
              >
                <option value="SUV">SUV</option>
                <option value="MPV">MPV</option>
                <option value="Hatchback">Hatchback</option>
                <option value="Sedan">Sedan</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="sell-fuel">Fuel Type *</label>
              <select
                id="sell-fuel"
                name="fuel"
                required
                value={form.fuel}
                onChange={handleChange}
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="sell-trans">Transmission *</label>
              <select
                id="sell-trans"
                name="transmission"
                required
                value={form.transmission}
                onChange={handleChange}
              >
                <option value="Automatic">Automatic</option>
                <option value="Manual">Manual</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>2. Budget, Usage &amp; Specifications</legend>

          <div className="form-grid-4">
            <div className="field">
              <label htmlFor="sell-price">Expected Price (₹ Lakhs) *</label>
              <input
                id="sell-price"
                name="priceLakhs"
                type="number"
                min="1"
                max="1000"
                step="0.1"
                required
                placeholder="e.g. 14.5"
                value={form.priceLakhs}
                onChange={handleChange}
                data-error="err-price"
              />
              <div id="err-price" className="error-msg">
                Error: Enter a valid asking price in ₹ Lakhs.
              </div>
              <button
                type="button"
                className="reset-link"
                onClick={handleEstimatePrice}
                disabled={estimating}
                style={{ alignSelf: "flex-start", marginTop: "4px" }}
              >
                {estimating ? "Calculating..." : "Get Python Fair-Price Estimate"}
              </button>
              {priceEstimate && (
                <span className="api-hint">
                  Fair Value: ₹ {priceEstimate.minLakhs}L – ₹ {priceEstimate.maxLakhs}L (Suggested: ₹{" "}
                  {priceEstimate.fairLakhs}L)
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="sell-year">Registration Year *</label>
              <input
                id="sell-year"
                name="year"
                type="number"
                min="2005"
                max="2026"
                required
                value={form.year}
                onChange={handleChange}
                data-error="err-year"
              />
              <div id="err-year" className="error-msg">
                Error: Enter a year between 2005 and 2026.
              </div>
            </div>

            <div className="field">
              <label htmlFor="sell-km">Kilometers Driven *</label>
              <input
                id="sell-km"
                name="kmDriven"
                type="number"
                min="0"
                max="500000"
                required
                placeholder="e.g. 24000"
                value={form.kmDriven}
                onChange={handleChange}
                data-error="err-km"
              />
              <div id="err-km" className="error-msg">
                Error: Enter kilometers driven.
              </div>
            </div>

            <div className="field">
              <label htmlFor="sell-ownership">Ownership *</label>
              <select
                id="sell-ownership"
                name="ownership"
                value={form.ownership}
                onChange={handleChange}
              >
                <option value="1st Owner">1st Owner</option>
                <option value="2nd Owner">2nd Owner</option>
                <option value="3rd Owner">3rd Owner</option>
              </select>
            </div>
          </div>

          <div className="form-grid-4">
            <div className="field">
              <label htmlFor="sell-engine">Engine (Optional)</label>
              <input
                id="sell-engine"
                name="engine"
                type="text"
                placeholder="e.g. 1498 cc Turbo"
                value={form.engine}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="sell-power">Power (Optional)</label>
              <input
                id="sell-power"
                name="power"
                type="text"
                placeholder="e.g. 158 bhp"
                value={form.power}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="sell-mileage">Mileage (Optional)</label>
              <input
                id="sell-mileage"
                name="mileage"
                type="text"
                placeholder="e.g. 18.4 km/l"
                value={form.mileage}
                onChange={handleChange}
              />
            </div>

            <div className="field">
              <label htmlFor="sell-seats">Seating Capacity</label>
              <select id="sell-seats" name="seats" value={form.seats} onChange={handleChange}>
                <option value="4">4 Seats</option>
                <option value="5">5 Seats</option>
                <option value="6">6 Seats</option>
                <option value="7">7 Seats</option>
                <option value="8">8 Seats</option>
              </select>
            </div>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend>3. Realistic Photos &amp; Seller Contact</legend>

          <div className="photo-picker-layout">
            <div>
              <div className="field">
                <label htmlFor="sell-image">Car Photo URL</label>
                <input
                  id="sell-image"
                  name="image"
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={form.image}
                  onChange={handleChange}
                />
              </div>

              <p className="preset-label">
                Or pick a realistic {form.bodyType} photo preset:
              </p>
              <div className="photo-presets">
                {presetsForBody.map((preset, idx) => (
                  <button
                    key={preset.url}
                    type="button"
                    className={`preset-thumb ${form.image === preset.url ? "active" : ""}`}
                    onClick={() => setForm((prev) => ({ ...prev, image: preset.url }))}
                    aria-label={`Select ${preset.caption || `${form.bodyType} photo ${idx + 1}`}`}
                    title={preset.caption}
                  >
                    <img src={preset.url} alt="" />
                  </button>
                ))}
              </div>
            </div>

            <div className="live-photo-preview">
              <span>Live Card Preview</span>
              <img
                src={form.image || FALLBACK_CAR_IMAGE}
                alt="Car preview"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_CAR_IMAGE;
                }}
              />
            </div>
          </div>

          <div className="form-grid-3">
            <div className="field">
              <label htmlFor="sell-city">City / Location *</label>
              <input
                id="sell-city"
                name="city"
                type="text"
                required
                placeholder="e.g. Trichy, Chennai"
                value={form.city}
                onChange={handleChange}
                data-error="err-city"
              />
              <div id="err-city" className="error-msg">
                Error: Please enter the car&apos;s city.
              </div>
            </div>

            <div className="field">
              <label htmlFor="sell-seller">Your Name *</label>
              <input
                id="sell-seller"
                name="sellerName"
                type="text"
                required
                autoComplete="name"
                placeholder="e.g. Sudharsun A"
                value={form.sellerName}
                onChange={handleChange}
                data-error="err-seller"
              />
              <div id="err-seller" className="error-msg">
                Error: Please enter your name.
              </div>
            </div>

            <div className="field">
              <label htmlFor="sell-phone">Mobile Number *</label>
              <input
                id="sell-phone"
                name="sellerPhone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                pattern="[0-9+\-\s]{10,15}"
                placeholder="e.g. +91 9080454067"
                value={form.sellerPhone}
                onChange={handleChange}
                data-error="err-phone"
              />
              <div id="err-phone" className="error-msg">
                Error: Enter a valid 10–15 digit phone number.
              </div>
            </div>
          </div>

          <div className="field">
            <label htmlFor="sell-features">Key Features (comma separated)</label>
            <input
              id="sell-features"
              name="features"
              type="text"
              placeholder="e.g. Sunroof, 6 Airbags, Apple CarPlay, Cruise Control"
              value={form.features}
              onChange={handleChange}
            />
          </div>

          <div className="field">
            <label htmlFor="sell-desc">Additional Notes for Buyers</label>
            <textarea
              id="sell-desc"
              name="description"
              rows="3"
              placeholder="Service history, insurance validity, tyre condition..."
              value={form.description}
              onChange={handleChange}
            />
          </div>
        </fieldset>

        <button type="submit" className="primary-btn submit-listing-btn" disabled={submitting}>
          <FaCar aria-hidden="true" />{" "}
          {submitting ? "Publishing to Database..." : "Publish Car to Marketplace"}
        </button>
      </form>
    </section>
  );
}

export default SellCar;
