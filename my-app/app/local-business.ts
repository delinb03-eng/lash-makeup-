// Public vendor profiles describe makeup artistry across the DFW region.
export const serviceArea = "Dallas–Fort Worth and surrounding areas, Texas";

export const serviceNames = [
  { id: "bridal", name: "Bridal makeup", description: "Wedding makeup, bridal trial and wedding party enquiries." },
  { id: "editorial", name: "Editorial and commercial makeup", description: "Makeup for photoshoots, beauty campaigns and creative projects." },
  { id: "film", name: "Film and television makeup", description: "Makeup enquiries for film and television productions." },
] as const;

export const vendorProfiles = {
  knot: "https://www.theknot.com/marketplace/lash-makeup-fort-worth-tx-2076178",
  weddingWire: "https://www.weddingwire.com/biz/lash-makeup/cc711e39fbb22d0e.html",
} as const;

// Supply the client's confirmed Business Profile URL at deployment.
export const verifiedMapsUrl = process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || undefined;
export const mapsSearchUrl =
  "https://www.google.com/maps/search/?api=1&query=LASH%20Makeup%20Fort%20Worth%20Texas";
