/**
 * Simplified province center coordinates for the Indonesia heatmap.
 * Uses approximate geographic centers of each province for CircleMarker placement.
 */
export const PROVINCE_CENTERS: Record<
  string,
  { lat: number; lng: number; name: string }
> = {
  "11": { lat: 4.695, lng: 96.749, name: "Aceh" },
  "12": { lat: 2.116, lng: 99.545, name: "Sumatera Utara" },
  "13": { lat: -0.739, lng: 100.8, name: "Sumatera Barat" },
  "14": { lat: 0.293, lng: 101.706, name: "Riau" },
  "15": { lat: -1.61, lng: 103.613, name: "Jambi" },
  "16": { lat: -3.319, lng: 103.914, name: "Sumatera Selatan" },
  "17": { lat: -3.789, lng: 102.259, name: "Bengkulu" },
  "18": { lat: -4.558, lng: 105.406, name: "Lampung" },
  "19": { lat: -2.741, lng: 106.44, name: "Kepulauan Bangka Belitung" },
  "21": { lat: -0.789, lng: 104.479, name: "Kepulauan Riau" },
  "31": { lat: -6.211, lng: 106.845, name: "DKI Jakarta" },
  "32": { lat: -6.889, lng: 107.619, name: "Jawa Barat" },
  "33": { lat: -7.15, lng: 110.14, name: "Jawa Tengah" },
  "34": { lat: -7.797, lng: 110.37, name: "DI Yogyakarta" },
  "35": { lat: -7.536, lng: 112.238, name: "Jawa Timur" },
  "36": { lat: -6.405, lng: 106.064, name: "Banten" },
  "51": { lat: -8.409, lng: 115.189, name: "Bali" },
  "52": { lat: -8.652, lng: 117.362, name: "Nusa Tenggara Barat" },
  "53": { lat: -8.657, lng: 121.079, name: "Nusa Tenggara Timur" },
  "61": { lat: -0.279, lng: 111.475, name: "Kalimantan Barat" },
  "62": { lat: -1.681, lng: 113.382, name: "Kalimantan Tengah" },
  "63": { lat: -3.092, lng: 115.283, name: "Kalimantan Selatan" },
  "64": { lat: 1.271, lng: 116.825, name: "Kalimantan Timur" },
  "65": { lat: 3.073, lng: 116.041, name: "Kalimantan Utara" },
  "71": { lat: 0.725, lng: 124.44, name: "Sulawesi Utara" },
  "72": { lat: -0.681, lng: 121.497, name: "Sulawesi Tengah" },
  "73": { lat: -3.669, lng: 119.974, name: "Sulawesi Selatan" },
  "74": { lat: -3.545, lng: 121.727, name: "Sulawesi Tenggara" },
  "75": { lat: 0.557, lng: 123.059, name: "Gorontalo" },
  "76": { lat: -2.684, lng: 118.888, name: "Sulawesi Barat" },
  "81": { lat: -3.239, lng: 130.145, name: "Maluku" },
  "82": { lat: 1.571, lng: 127.809, name: "Maluku Utara" },
  "91": { lat: -4.269, lng: 138.08, name: "Papua" },
  "92": { lat: -0.862, lng: 134.062, name: "Papua Barat" },
};
