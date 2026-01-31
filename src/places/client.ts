import {
  type LatLng,
  type NearbySearchResponse,
  type Restaurant,
  placeToRestaurant,
} from "./types";

const PLACES_API_BASE = "https://places.googleapis.com/v1";

// Fields we want from the API (controls pricing)
const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.location",
  "places.rating",
  "places.userRatingCount",
  "places.priceLevel",
  "places.primaryType",
  "places.types",
  "places.photos",
  "places.currentOpeningHours",
  "places.websiteUri",
  "places.googleMapsUri",
].join(",");

export interface SearchOptions {
  center: LatLng;
  radiusMeters?: number;
  maxResults?: number;
}

export async function searchNearbyRestaurants(
  apiKey: string,
  options: SearchOptions
): Promise<Restaurant[]> {
  const { center, radiusMeters = 1500, maxResults = 20 } = options;

  const response = await fetch(`${PLACES_API_BASE}/places:searchNearby`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify({
      includedTypes: ["restaurant"],
      maxResultCount: maxResults,
      locationRestriction: {
        circle: {
          center: {
            latitude: center.latitude,
            longitude: center.longitude,
          },
          radius: radiusMeters,
        },
      },
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Places API error: ${response.status} - ${error}`);
  }

  const data = (await response.json()) as NearbySearchResponse;
  return (data.places ?? []).map(placeToRestaurant);
}

// Get photo URL from photo reference
export function getPhotoUrl(
  apiKey: string,
  photoRef: string,
  maxWidth: number = 400
): string {
  // Photo ref format: places/{place_id}/photos/{photo_id}
  return `${PLACES_API_BASE}/${photoRef}/media?maxWidthPx=${maxWidth}&key=${apiKey}`;
}

// Geocode an address/place name to coordinates
export async function geocodeAddress(
  apiKey: string,
  address: string
): Promise<LatLng | null> {
  // Using Places Text Search to find location
  const response = await fetch(`${PLACES_API_BASE}/places:searchText`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": "places.location,places.displayName",
    },
    body: JSON.stringify({
      textQuery: address,
      maxResultCount: 1,
    }),
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as { places?: { location: LatLng }[] };
  if (data.places?.[0]?.location) {
    return data.places[0].location;
  }
  return null;
}
