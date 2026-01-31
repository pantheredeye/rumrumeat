// Google Places API (New) types
// https://developers.google.com/maps/documentation/places/web-service/nearby-search

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface Place {
  id: string;
  displayName: { text: string; languageCode: string };
  formattedAddress?: string;
  location: LatLng;
  rating?: number;
  userRatingCount?: number;
  priceLevel?:
    | "PRICE_LEVEL_FREE"
    | "PRICE_LEVEL_INEXPENSIVE"
    | "PRICE_LEVEL_MODERATE"
    | "PRICE_LEVEL_EXPENSIVE"
    | "PRICE_LEVEL_VERY_EXPENSIVE";
  primaryType?: string;
  types?: string[];
  photos?: { name: string; widthPx: number; heightPx: number }[];
  currentOpeningHours?: {
    openNow: boolean;
    weekdayDescriptions?: string[];
  };
  websiteUri?: string;
  googleMapsUri?: string;
}

export interface NearbySearchRequest {
  includedTypes?: string[];
  excludedTypes?: string[];
  maxResultCount?: number;
  locationRestriction: {
    circle: {
      center: LatLng;
      radius: number; // meters
    };
  };
}

export interface NearbySearchResponse {
  places: Place[];
}

// Simplified restaurant type for our UI
export interface Restaurant {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating: number | null;
  ratingCount: number;
  priceLevel: number; // 0-4
  cuisine: string;
  types: string[];
  photoRef: string | null;
  openNow: boolean | null;
  website: string | null;
  mapsUrl: string | null;
}

// Convert price level string to number
export function priceLevelToNumber(
  level?: Place["priceLevel"]
): number {
  switch (level) {
    case "PRICE_LEVEL_FREE":
      return 0;
    case "PRICE_LEVEL_INEXPENSIVE":
      return 1;
    case "PRICE_LEVEL_MODERATE":
      return 2;
    case "PRICE_LEVEL_EXPENSIVE":
      return 3;
    case "PRICE_LEVEL_VERY_EXPENSIVE":
      return 4;
    default:
      return -1; // unknown
  }
}

// Extract primary cuisine from types
export function extractCuisine(types?: string[]): string {
  if (!types) return "Restaurant";

  // Common cuisine types from Places API
  const cuisineTypes = [
    "italian_restaurant",
    "mexican_restaurant",
    "chinese_restaurant",
    "japanese_restaurant",
    "thai_restaurant",
    "indian_restaurant",
    "american_restaurant",
    "french_restaurant",
    "mediterranean_restaurant",
    "korean_restaurant",
    "vietnamese_restaurant",
    "greek_restaurant",
    "spanish_restaurant",
    "middle_eastern_restaurant",
    "seafood_restaurant",
    "steak_house",
    "pizza_restaurant",
    "sushi_restaurant",
    "barbecue_restaurant",
    "fast_food_restaurant",
    "cafe",
    "bakery",
    "bar",
    "coffee_shop",
  ];

  const found = types.find((t) => cuisineTypes.includes(t));
  if (found) {
    return found
      .replace(/_restaurant$/, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  return "Restaurant";
}

// Convert API Place to our Restaurant type
export function placeToRestaurant(place: Place): Restaurant {
  return {
    id: place.id,
    name: place.displayName.text,
    address: place.formattedAddress ?? "",
    lat: place.location.latitude,
    lng: place.location.longitude,
    rating: place.rating ?? null,
    ratingCount: place.userRatingCount ?? 0,
    priceLevel: priceLevelToNumber(place.priceLevel),
    cuisine: extractCuisine(place.types),
    types: place.types ?? [],
    photoRef: place.photos?.[0]?.name ?? null,
    openNow: place.currentOpeningHours?.openNow ?? null,
    website: place.websiteUri ?? null,
    mapsUrl: place.googleMapsUri ?? null,
  };
}
