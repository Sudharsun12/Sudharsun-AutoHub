import axios from "axios";

const SELLER_STORAGE_KEY = "autohub_seller_cars_v1";
const SAVED_STORAGE_KEY = "autohub_saved_cars_v1";
const BOOKINGS_STORAGE_KEY = "autohub_test_drives_v1";

export function formatInrPrice(priceLakhs) {
  const num = Number(priceLakhs);
  if (Number.isNaN(num) || num <= 0) return "₹ Contact for Price";
  if (num >= 100) {
    return `₹ ${(num / 100).toFixed(2)} Crore`;
  }
  return `₹ ${num.toFixed(2)} Lakhs`;
}

export const BODY_TYPE_PHOTO_PRESETS = {
  SUV: [
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Toyota_Fortuner_India.jpg/1280px-Toyota_Fortuner_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "SUV Exterior Front",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b4/2024_Mahindra_Scorpio_Z8L_front.jpg/1280px-2024_Mahindra_Scorpio_Z8L_front.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "SUV Front Stance",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/2021_Toyota_Fortuner_2.4_VRZ_GR_Sport_4x2_GUN165R_interior_%2820211117%29.jpg/1280px-2021_Toyota_Fortuner_2.4_VRZ_GR_Sport_4x2_GUN165R_interior_%2820211117%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "SUV Interior Dashboard",
    },
  ],
  MPV: [
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Toyota_Zenix_2.0_Q_HEV_2023.jpg/1280px-Toyota_Zenix_2.0_Q_HEV_2023.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "MPV Exterior Front",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Toyota_Innova_Crysta_2.4_Z_side.jpg/1280px-Toyota_Innova_Crysta_2.4_Z_side.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "MPV Side Profile",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Toyota_Zenix_2.0_V_2023_%2819%29.jpg/1280px-Toyota_Zenix_2.0_V_2023_%2819%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "MPV Interior Cabin",
    },
  ],
  Sedan: [
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ef/2023_Volkswagen_Virtus_Topline_front_20230520.jpg/1280px-2023_Volkswagen_Virtus_Topline_front_20230520.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "Sedan Exterior Front",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/BMW_G20_%282022%29_1X7A6118.jpg/1280px-BMW_G20_%282022%29_1X7A6118.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "Executive Sedan Profile",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0c/BMW_G20_LCI_Sensatec_Perforated_Cognac_%286%29.jpg/1280px-BMW_G20_LCI_Sensatec_Perforated_Cognac_%286%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "Sedan Leather Interior",
    },
  ],
  Hatchback: [
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Hyundai_i20_%28BC3%29_Facelift_Auto_Zuerich_2023_1X7A0968.jpg/1280px-Hyundai_i20_%28BC3%29_Facelift_Auto_Zuerich_2023_1X7A0968.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "Hatchback Exterior Front",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Tata_Altroz_fronte.jpg/1280px-Tata_Altroz_fronte.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "Hatchback Road Stance",
    },
    {
      url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/2020_Suzuki_Swift_facelift_Interior.jpg/1280px-2020_Suzuki_Swift_facelift_Interior.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
      caption: "Hatchback Interior Cockpit",
    },
  ],
};

export const FALLBACK_CAR_IMAGE =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Toyota_Fortuner_India.jpg/1280px-Toyota_Fortuner_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail";

export function getSellerCars() {
  try {
    const raw = localStorage.getItem(SELLER_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Fetch cars from the Express + MySQL REST API (/api/cars).
 * Falls back to static JSON if the backend server is offline.
 */
export async function fetchCars(params = {}) {
  try {
    const response = await axios.get("/api/cars", {
      params,
      headers: { Accept: "application/json" },
      timeout: 5000,
    });
    if (Array.isArray(response.data)) {
      return response.data;
    }
  } catch {
    // Fallback to static JSON + localStorage if Express/MySQL isn't started yet
  }

  const fallbackRes = await axios.get("/api/cars.json", {
    headers: { Accept: "application/json" },
  });
  const apiCars = Array.isArray(fallbackRes.data) ? fallbackRes.data : [];
  return [...getSellerCars(), ...apiCars];
}

/**
 * Check backend MySQL health status.
 */
export async function checkApiHealth() {
  try {
    const res = await axios.get("/api/health", { timeout: 3000 });
    return res.data;
  } catch {
    return { status: "offline" };
  }
}

/**
 * Save a new seller car listing via POST /api/cars (MySQL).
 */
export async function saveSellerCar(formData) {
  const bodyType = formData.bodyType || "SUV";
  const presets = BODY_TYPE_PHOTO_PRESETS[bodyType] || BODY_TYPE_PHOTO_PRESETS.SUV;
  const customImages = (formData.galleryUrls || [])
    .map((u, idx) => ({ url: u.trim(), caption: `Seller Photo ${idx + 1}` }))
    .filter((item) => item.url);

  const primaryUrl = formData.image?.trim() || presets[0].url;
  const mergedImages =
    customImages.length > 0
      ? customImages
      : [
          { url: primaryUrl, caption: "Exterior Front" },
          ...presets.filter((p) => p.url !== primaryUrl),
        ];

  const payload = {
    brand: formData.brand.trim(),
    model: formData.model.trim(),
    bodyType,
    fuel: formData.fuel,
    transmission: formData.transmission,
    year: Number(formData.year),
    priceLakhs: Number(formData.priceLakhs),
    kmDriven: Number(formData.kmDriven),
    engine: formData.engine?.trim() || "1498 cc",
    power: formData.power?.trim() || "115 bhp",
    torque: formData.torque?.trim() || "210 Nm",
    mileage: formData.mileage?.trim() || "17.5 km/l",
    seats: Number(formData.seats) || (bodyType === "MPV" ? 7 : 5),
    ownership: formData.ownership || "1st Owner",
    city: formData.city.trim(),
    color: formData.color?.trim() || "Metallic Silver",
    sellerName: formData.sellerName.trim(),
    sellerPhone: formData.sellerPhone.trim(),
    features: formData.features,
    description: formData.description,
    images: mergedImages,
  };

  try {
    const response = await axios.post("/api/cars", payload, { timeout: 6000 });
    return response.data;
  } catch {
    const localCar = {
      ...payload,
      id: `seller-${Date.now()}`,
      name: `${payload.brand} ${payload.model}`,
      priceDisplay: formatInrPrice(payload.priceLakhs),
      sellerType: "User Listing",
      isUserListing: true,
      image: mergedImages[0]?.url || FALLBACK_CAR_IMAGE,
      gallery: mergedImages,
      features: String(payload.features || "Verified Listing, RC Available")
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
    };
    const existing = getSellerCars();
    localStorage.setItem(SELLER_STORAGE_KEY, JSON.stringify([localCar, ...existing]));
    return localCar;
  }
}

/**
 * Fetch real vehicle model names for a make (via Express proxy or NHTSA directly).
 */
export async function fetchModelsForMake(make) {
  const cleanMake = make?.trim();
  if (!cleanMake) return [];
  try {
    const res = await axios.get(`/api/models/${encodeURIComponent(cleanMake)}`, { timeout: 6000 });
    if (Array.isArray(res.data)) return res.data;
  } catch {
    // Fallback to direct NHTSA call
  }
  const url = `https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/${encodeURIComponent(
    cleanMake
  )}?format=json`;
  const response = await axios.get(url, { timeout: 8000 });
  const results = response.data?.Results || [];
  return [...new Set(results.map((item) => item.Model_Name).filter(Boolean))].slice(0, 40);
}

export function getSavedCarIds() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleSavedCarId(carId) {
  const current = getSavedCarIds();
  const updated = current.includes(carId)
    ? current.filter((id) => id !== carId)
    : [...current, carId];
  localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

/**
 * Save a buyer's test drive booking to MySQL via POST /api/bookings.
 */
export async function saveTestDriveBooking(booking) {
  try {
    const res = await axios.post("/api/bookings", booking, { timeout: 5000 });
    return res.data;
  } catch {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const entry = { ...booking, id: `td-${Date.now()}`, createdAt: new Date().toISOString() };
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([entry, ...existing]));
    return entry;
  }
}

/**
 * Submit a contact inquiry to MySQL via POST /api/contact.
 */
export async function submitContactInquiry(inquiry) {
  const res = await axios.post("/api/contact", inquiry, { timeout: 5000 });
  return res.data;
}

/**
 * Estimate fair market price via Python Flask POST /api/estimate-price.
 */
export async function estimateCarPrice(payload) {
  const res = await axios.post("/api/estimate-price", payload, { timeout: 5000 });
  return res.data;
}
