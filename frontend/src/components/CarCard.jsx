import { FaGasPump, FaCog, FaRoad, FaMapMarkerAlt, FaHeart, FaRegHeart } from "react-icons/fa";
import { FALLBACK_CAR_IMAGE } from "../api/carApi";

function CarCard({ car, onSelect, isSaved, onToggleSave, priority = false }) {
  const handleImgError = (e) => {
    if (e.currentTarget.src !== FALLBACK_CAR_IMAGE) {
      e.currentTarget.src = FALLBACK_CAR_IMAGE;
    }
  };

  return (
    <article className="car-card">
      <div className="car-card-media">
        <img
          src={car.image}
          alt={`${car.name} (${car.year} ${car.bodyType})`}
          loading={priority ? undefined : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          onError={handleImgError}
        />
        <span className="car-badge body-badge">{car.bodyType}</span>
        {car.isUserListing && (
          <span className="car-badge seller-badge">Seller Listed</span>
        )}
        {onToggleSave && (
          <button
            type="button"
            className={`save-btn ${isSaved ? "saved" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(car.id);
            }}
            aria-label={isSaved ? `Remove ${car.name} from shortlist` : `Shortlist ${car.name}`}
            aria-pressed={Boolean(isSaved)}
          >
            {isSaved ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
      </div>

      <div className="car-info">
        <div className="car-title-row">
          <h2>{car.name}</h2>
          <span className="car-year-pill">{car.year}</span>
        </div>

        <p className="car-location">
          <FaMapMarkerAlt aria-hidden="true" /> {car.city} • {car.ownership}
        </p>

        <div className="car-specs-pills">
          <span>
            <FaGasPump aria-hidden="true" /> {car.fuel}
          </span>
          <span>
            <FaCog aria-hidden="true" /> {car.transmission}
          </span>
          <span>
            <FaRoad aria-hidden="true" /> {Number(car.kmDriven).toLocaleString("en-IN")} km
          </span>
        </div>

        <div className="car-price-row">
          <h3>{car.priceDisplay}</h3>
          <span className="car-seats">
            {car.priceEstimate?.dealRating === "Great Deal"
              ? "★ Great Deal"
              : `${car.seats} Seater`}
          </span>
        </div>

        <button
          type="button"
          className="view-details-btn"
          onClick={() => onSelect(car)}
        >
          View Specs &amp; Gallery
        </button>
      </div>
    </article>
  );
}

export default CarCard;
