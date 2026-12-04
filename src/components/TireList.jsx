import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getTiresByTruck,
  createTire,
  updateTire,
  archiveTire,
} from "../api";
import { useSelector } from "react-redux";
import { selectTableDensity } from "../app/uiSlice";

export default function TireList({ truckId }) {
  const queryClient = useQueryClient();
  const density = useSelector(selectTableDensity);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const {
    data: tires = [],
    isLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ["private", "tires", "by-truck", truckId],
    queryFn: ({ signal }) => getTiresByTruck(truckId, { signal }),
    enabled: !!truckId,
  });

  const createMutation = useMutation({
    mutationFn: (body) => createTire(truckId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["private", "tires"] });
      queryClient.invalidateQueries({ queryKey: ["private", "camions"] });
      setShowForm(false);
      setError("");
    },
    onError: (err) => setError(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, body }) => updateTire(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["private", "tires"] });
      queryClient.invalidateQueries({ queryKey: ["private", "camions"] });
      setEditing(null);
      setError("");
    },
    onError: (err) => setError(err.message),
  });

  const archiveMutation = useMutation({
    mutationFn: (id) => archiveTire(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["private", "tires"] });
      queryClient.invalidateQueries({ queryKey: ["private", "camions"] });
    },
    onError: (err) => setError(err.message),
  });

  function handleSubmit(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = {
      position: String(form.get("position") || "").trim(),
      wear: Number(form.get("wear")),
      threshold: Number(form.get("threshold")),
    };
    if (editing) {
      updateMutation.mutate({ id: editing._id, body });
    } else {
      createMutation.mutate(body);
    }
  }

  function handleArchive(tire) {
    if (!window.confirm("Archiver ce pneu ?")) return;
    archiveMutation.mutate(tire._id);
  }

  return (
    <section>
      <div className="filter-row">
        <h2>Pneus du camion</h2>
        <button type="button" onClick={() => { setShowForm(!showForm); setEditing(null); }}>
          {showForm ? "Fermer" : "+ Nouveau pneu"}
        </button>
      </div>

      {(showForm || editing) && (
        <form className="user-form" onSubmit={handleSubmit}>
          <h3>{editing ? "Modifier le pneu" : "Nouveau pneu"}</h3>

          <label htmlFor="tire-position">Position</label>
          <input
            id="tire-position"
            name="position"
            defaultValue={editing?.position || ""}
            required
            disabled={createMutation.isPending || updateMutation.isPending}
          />

          <label htmlFor="tire-wear">Usure (0-1)</label>
          <input
            id="tire-wear"
            name="wear"
            type="number"
            step="0.01"
            min="0"
            max="1"
            defaultValue={editing?.wear ?? ""}
            required
            disabled={createMutation.isPending || updateMutation.isPending}
          />

          <label htmlFor="tire-threshold">Seuil (0-1)</label>
          <input
            id="tire-threshold"
            name="threshold"
            type="number"
            step="0.01"
            min="0"
            max="1"
            defaultValue={editing?.threshold ?? ""}
            required
            disabled={createMutation.isPending || updateMutation.isPending}
          />

          {error && <p role="alert" className="error">{error}</p>}

          <div className="form-actions">
            <button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
              {createMutation.isPending || updateMutation.isPending
                ? "Enregistrement..."
                : "Enregistrer"}
            </button>
            <button type="button" onClick={() => { setShowForm(false); setEditing(null); }}>
              Annuler
            </button>
          </div>
        </form>
      )}

      {isLoading && <p role="status">Chargement...</p>}

      {queryError && (
        <div>
          <p role="alert" className="error">{queryError.message}</p>
          <button type="button" onClick={() => refetch()}>Réessayer</button>
        </div>
      )}

      {!isLoading && !queryError && tires.length === 0 && <p>Aucun pneu enregistré.</p>}

      <ul className={`item-list density-${density}`}>
        {tires.map((tire) => (
          <li key={tire._id} className="item">
            <div>
              <strong>{tire.position}</strong>
              <p>Usure : {(tire.wear * 100).toFixed(0)}% · Seuil : {(tire.threshold * 100).toFixed(0)}%</p>
            </div>
            <span className={`role-badge ${tire.wear >= tire.threshold ? "severity-critical" : "severity-info"}`}>
              {tire.wear >= tire.threshold ? "À remplacer" : "OK"}
            </span>
            <div className="form-actions">
              <button type="button" onClick={() => setEditing(tire)}>Modifier</button>
              <button type="button" onClick={() => handleArchive(tire)} disabled={archiveMutation.isPending}>
                Archiver
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}