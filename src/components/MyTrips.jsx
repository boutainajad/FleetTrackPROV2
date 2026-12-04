import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMyTrips, updateTripStatus } from "../api";

export default function MyTrips() {
  const queryClient = useQueryClient();
  const pending = useRef(new Set());
  const [busyIds, setBusyIds] = useState([]);

  // === Lecture via useQuery (remplace l'ancien useEffect) ===
  const {
    data: trips = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["private", "chauffeur", "trips", "list"],
    queryFn: ({ signal }) => getMyTrips({ signal }),
  });

  // === Mutation statut ===
  const mutation = useMutation({
    mutationFn: ({ id, statut }) => updateTripStatus(id, statut),
    onSuccess: () => {
      // Invalidation ciblée : uniquement la liste des trajets du chauffeur
      queryClient.invalidateQueries({
        queryKey: ["private", "chauffeur", "trips"],
      });
    },
  });

  async function changeStatus(trip) {
    if (pending.current.has(trip._id)) return;
    if (!["planifie", "en_cours"].includes(trip.statut)) return;

    pending.current.add(trip._id);
    setBusyIds([...pending.current]);
    try {
      await mutation.mutateAsync({
        id: trip._id,
        statut: trip.statut === "planifie" ? "en_cours" : "termine",
      });
    } catch {
      // L'erreur est dans mutation.error, on n'affiche rien ici
    } finally {
      pending.current.delete(trip._id);
      setBusyIds([...pending.current]);
    }
  }

  if (isLoading) return <p role="status">Chargement...</p>;

  return (
    <section>
      <h2>Mes trajets</h2>

      {error && (
        <div>
          <p role="alert" className="error">{error.message}</p>
          <button type="button" onClick={() => refetch()}>Réessayer</button>
        </div>
      )}

      {!error && trips.length === 0 && <p>Aucun trajet ne vous est assigné.</p>}

      <ul className="item-list">
        {trips.map((trip) => (
          <li key={trip._id} className="item" style={{ padding: 0, gap: 12 }}>
            <Link
              to={`/chauffeur/trajets/${encodeURIComponent(trip._id)}`}
              style={{
                display: "flex", flex: 1, alignSelf: "stretch",
                alignItems: "center", justifyContent: "space-between",
                gap: 12, padding: 16, color: "inherit", textDecoration: "none",
                minWidth: 0,
              }}
            >
              <span>{trip.siteDepart} → {trip.siteArrivee}</span>
              <span className="role-badge">{trip.statut}</span>
            </Link>

            {trip.statut === "planifie" && (
              <button
                type="button"
                disabled={busyIds.includes(trip._id)}
                onClick={() => changeStatus(trip)}
                style={{ marginRight: 16 }}
              >
                {busyIds.includes(trip._id) ? "Démarrage..." : "Démarrer le trajet"}
              </button>
            )}

            {trip.statut === "en_cours" && (
              <button
                type="button"
                disabled={busyIds.includes(trip._id)}
                onClick={() => changeStatus(trip)}
                style={{ marginRight: 16 }}
              >
                {busyIds.includes(trip._id) ? "Enregistrement..." : "Terminer le trajet"}
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}