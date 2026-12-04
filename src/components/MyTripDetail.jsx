import { Link, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getMyTripById, updateTripStatus } from "../api";
import MissionReportForm from "./MissionReportForm";
import MissionOrderButton from "./MissionOrderButton";

export default function MyTripDetail() {
  const { id } = useParams();
  const queryClient = useQueryClient();

  const {
    data: trip,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["private", "chauffeur", "trips", "detail", id],
    queryFn: ({ signal }) => getMyTripById(id, { signal }),
    enabled: !!id,
  });

  const statusMutation = useMutation({
    mutationFn: (statut) => updateTripStatus(id, statut),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["private", "chauffeur", "trips"],
      });
    },
  });

  if (isLoading) return <p role="status">Chargement...</p>;

  if (error) {
    return (
      <section className="detail-panel">
        <p role="alert" className="error">{error.message}</p>
        <button onClick={() => refetch()}>Réessayer</button>
        <Link to="/chauffeur/trajets">Retour aux trajets</Link>
      </section>
    );
  }

  if (!trip) return null;

  return (
    <section className="detail-panel">
      <h2>Détail du trajet</h2>

      <p>ID : {trip._id}</p>
      <p>Départ : {trip.siteDepart}</p>
      <p>Arrivée : {trip.siteArrivee}</p>
      <p>Marchandise : {trip.marchandise}</p>
      <p>Statut : <strong>{trip.statut}</strong></p>

      {trip.kmDepart != null && <p>Kilométrage de départ : {trip.kmDepart} km</p>}
      {trip.kmArrivee != null && <p>Kilométrage d'arrivée : {trip.kmArrivee} km</p>}
      {trip.gasoilLitres != null && <p>Gasoil : {trip.gasoilLitres} L</p>}

      <div className="form-actions">
        {trip.statut === "planifie" && (
          <button
            type="button"
            onClick={() => statusMutation.mutate("en_cours")}
            disabled={statusMutation.isPending}
          >
            {statusMutation.isPending ? "Démarrage..." : "Démarrer le trajet"}
          </button>
        )}
        {trip.statut === "en_cours" && (
          <button
            type="button"
            onClick={() => statusMutation.mutate("termine")}
            disabled={statusMutation.isPending}
          >
            {statusMutation.isPending ? "Enregistrement..." : "Terminer le trajet"}
          </button>
        )}
      </div>

      {statusMutation.isError && (
        <p className="error" role="alert">{statusMutation.error.message}</p>
      )}

      <MissionReportForm key={trip._id} trip={trip} />

      <section className="mission-order-section">
        <h3>Ordre de mission</h3>
        <MissionOrderButton tripId={trip._id} />
      </section>

      {trip.statut === "termine" && <p>Ce trajet est terminé.</p>}

      <Link to="/chauffeur/trajets">Retour aux trajets</Link>
    </section>
  );
}