import { useEffect, useRef, useState } from "react";
import { FaTimes, FaCheckCircle, FaPhoneAlt, FaCalendarAlt } from "react-icons/fa";
import { FALLBACK_CAR_IMAGE, saveTestDriveBooking } from "../api/carApi";

function normalizeGallery(car) {
  if (!car) return [];
  if (Array.isArray(car.gallery) && car.gallery.length > 0) {
    return car.gallery.map((item, idx) =>
      typeof item === "string"
        ? { url: item, caption: `Photo ${idx + 1}` }
        : { url: item.url, caption: item.caption || `Photo ${idx + 1}` }
    );
  }
  return car.image ? [{ url: car.image, caption: "Exterior View" }] : [];
}

function CarDetailModal({ car, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (car) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [car]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };
    dialog.addEventListener("close", handleClose);

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onPointerDown = (e) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e) => {
        if (pressedOutside && outside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);

      return () => {
        dialog.removeEventListener("close", handleClose);
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="car-modal-title"
      className="car-modal"
    >
      {car && (
        <CarDetailBody
          key={car.id}
          car={car}
          onRequestClose={() => dialogRef.current?.close()}
        />
      )}
    </dialog>
  );
}

function CarDetailBody({ car, onRequestClose }) {
  const gallery = normalizeGallery(car);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showBooking, setShowBooking] = useState(false);
  const [bookingDone, setBookingDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");

  const activePhoto = gallery[activeIndex] || gallery[0];

  const handleImgError = (e) => {
    if (e.currentTarget.src !== FALLBACK_CAR_IMAGE) {
      e.currentTarget.src = FALLBACK_CAR_IMAGE;
    }
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector(":invalid");
      firstInvalid?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await saveTestDriveBooking({
        carId: car.id,
        carName: car.name,
        buyerName,
        buyerPhone,
        preferredDate,
      });
      setBookingDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="car-modal-content">
      <div className="car-modal-header">
        <div>
          <span className="car-modal-tag">
            {car.bodyType} • {car.year} • {car.sellerType}
          </span>
          <h1 id="car-modal-title">{car.name}</h1>
        </div>
        <button
          type="button"
          className="modal-close-btn"
          onClick={onRequestClose}
          aria-label="Close car details"
          autoFocus
        >
          <FaTimes aria-hidden="true" />
        </button>
      </div>

      <div className="car-modal-body">
        <div className="car-gallery-col">
          <div className="gallery-main">
            <img
              src={activePhoto?.url || car.image}
              alt={`${car.name} — ${activePhoto?.caption || "Exterior"}`}
              onError={handleImgError}
            />
            {activePhoto?.caption && (
              <span className="gallery-caption-pill">
                {activeIndex + 1}/{gallery.length} • {activePhoto.caption}
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div className="gallery-thumbs">
              {gallery.map((item, idx) => (
                <button
                  key={`${car.id}-thumb-${idx}`}
                  type="button"
                  className={`thumb-btn ${activeIndex === idx ? "active" : ""}`}
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`View ${item.caption}`}
                  title={item.caption}
                >
                  <img
                    src={item.url}
                    alt=""
                    fetchPriority={idx === 0 ? undefined : "low"}
                    onError={handleImgError}
                  />
                </button>
              ))}
            </div>
          )}

          <p className="car-modal-desc">{car.description}</p>

          <div className="features-wrap">
            <h2>Key Features</h2>
            <ul className="features-list">
              {car.features?.map((feat) => (
                <li key={feat}>
                  <FaCheckCircle aria-hidden="true" /> {feat}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="car-specs-col">
          <div className="modal-price-card">
            <div>
              <span className="price-label">Asking Price</span>
              <p className="modal-price">{car.priceDisplay}</p>
            </div>
            <div className="seller-meta">
              <strong>{car.sellerName}</strong>
              <span>{car.city}</span>
            </div>
          </div>

          <h2 className="specs-heading">Full Specifications</h2>
          <dl className="specs-grid">
            <div>
              <dt>Body Type</dt>
              <dd>{car.bodyType}</dd>
            </div>
            <div>
              <dt>Fuel Type</dt>
              <dd>{car.fuel}</dd>
            </div>
            <div>
              <dt>Transmission</dt>
              <dd>{car.transmission}</dd>
            </div>
            <div>
              <dt>Model Year</dt>
              <dd>{car.year}</dd>
            </div>
            <div>
              <dt>Kilometers</dt>
              <dd>{Number(car.kmDriven).toLocaleString("en-IN")} km</dd>
            </div>
            <div>
              <dt>Engine</dt>
              <dd>{car.engine}</dd>
            </div>
            <div>
              <dt>Max Power</dt>
              <dd>{car.power}</dd>
            </div>
            <div>
              <dt>Max Torque</dt>
              <dd>{car.torque}</dd>
            </div>
            <div>
              <dt>Mileage</dt>
              <dd>{car.mileage}</dd>
            </div>
            <div>
              <dt>Seating</dt>
              <dd>{car.seats} Seats</dd>
            </div>
            <div>
              <dt>Ownership</dt>
              <dd>{car.ownership}</dd>
            </div>
            <div>
              <dt>Color</dt>
              <dd>{car.color}</dd>
            </div>
          </dl>

          {!showBooking && !bookingDone && (
            <div className="modal-actions">
              <button
                type="button"
                className="primary-btn full-width"
                onClick={() => setShowBooking(true)}
              >
                <FaCalendarAlt aria-hidden="true" /> Book Test Drive / Contact Seller
              </button>
            </div>
          )}

          {showBooking && !bookingDone && (
            <form className="booking-form" onSubmit={handleBookingSubmit} noValidate>
              <h3>Schedule a Test Drive</h3>
              <div className="field">
                <label htmlFor="td-name">Your Name *</label>
                <input
                  id="td-name"
                  name="buyerName"
                  type="text"
                  required
                  autoComplete="name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="td-phone">Mobile Number *</label>
                <input
                  id="td-phone"
                  name="buyerPhone"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  pattern="[0-9+\-\s]{10,15}"
                  value={buyerPhone}
                  onChange={(e) => setBuyerPhone(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="td-date">Preferred Date *</label>
                <input
                  id="td-date"
                  name="preferredDate"
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                />
              </div>
              <div className="booking-btn-row">
                <button type="submit" className="primary-btn" disabled={submitting}>
                  {submitting ? "Saving..." : "Confirm Booking"}
                </button>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => setShowBooking(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {bookingDone && (
            <div className="booking-success" role="status">
              <FaPhoneAlt aria-hidden="true" />
              <div>
                <strong>Test Drive Requested!</strong>
                <p>
                  Saved to AutoHub database. Our specialist will call {buyerPhone} to confirm your{" "}
                  {car.name} viewing on {preferredDate}.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CarDetailModal;
