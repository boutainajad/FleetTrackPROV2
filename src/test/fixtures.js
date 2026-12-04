export const adminUser = {
  _id: 'u-admin',
  nom: 'Admin Test',
  email: 'admin@test.local',
  role: 'admin',
  statut: 'actif',
}

export const driverUser = {
  _id: 'u-driver',
  nom: 'Ali Chauffeur',
  email: 'ali@test.local',
  role: 'chauffeur',
  statut: 'actif',
}

export const sampleTrip = {
  _id: 'trip-1',
  siteDepart: 'Casablanca',
  siteArrivee: 'Rabat',
  marchandise: 'Palettes',
  statut: 'en_cours',
  chauffeurId: driverUser._id,
  kmDepart: 12000,
}

export const sampleAlert = {
  _id: 'alert-1',
  title: 'Vidange dépassée',
  severity: 'critical',
  truckId: 'cam-1',
}

export const sampleTire = {
  _id: 'tire-1',
  truckId: 'cam-1',
  position: 'AVG',
  wear: 0.35,
  threshold: 0.7,
  status: 'ok',
}