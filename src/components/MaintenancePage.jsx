import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectTableDensity } from "../app/uiSlice";
import { getMaintenanceAlerts } from "../api";
import AlertList from "./AlertList";

export default function MaintenancePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const severity = searchParams.get("severity") || "";
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const density = useSelector(selectTableDensity);

  const {
    data: alerts = [],
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["private", "maintenance", "alerts"],
    queryFn: ({ signal }) => getMaintenanceAlerts({ signal }),
  });

  const visibleAlerts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return alerts.filter((alert) => {
      const matchSeverity = !severity || alert.severity === severity;
      const matchSearch =
        !needle || (alert.title || "").toLowerCase().includes(needle);
      return matchSeverity && matchSearch;
    });
  }, [alerts, severity, search]);

  const handleSelectAlert = useCallback((id) => {
    setSelectedId((current) => (current === id ? null : id));
  }, []);

  function changeSeverity(event) {
    const value = event.target.value;
    const next = new URLSearchParams(searchParams);
    if (value) next.set("severity", value);
    else next.delete("severity");
    setSearchParams(next);
  }

  const selectedAlert = visibleAlerts.find((a) => a._id === selectedId) || null;

  return (
    <section>
      <h2>Maintenance</h2>

      <div className="filter-row">
        <label htmlFor="alert-search">Recherche</label>
        <input
          id="alert-search"
          type="search"
          placeholder="Rechercher une alerte..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <label htmlFor="alert-severity">Criticité</label>
        <select id="alert-severity" value={severity} onChange={changeSeverity}>
          <option value="">Toutes</option>
          <option value="info">Info</option>
          <option value="warning">Avertissement</option>
          <option value="critical">Critique</option>
        </select>

        <button type="button" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? "Actualisation..." : "Actualiser"}
        </button>

        <span>{visibleAlerts.length} alerte(s)</span>
      </div>

      {isLoading && <p role="status">Chargement...</p>}

      {error && (
        <div>
          <p role="alert" className="error">{error.message}</p>
          <button type="button" onClick={() => refetch()}>Réessayer</button>
        </div>
      )}

      {!isLoading && !error && (
        <AlertList
          alerts={visibleAlerts}
          selectedId={selectedId}
          onSelectAlert={handleSelectAlert}
          density={density}
        />
      )}

      {selectedAlert && (
        <div className="detail-panel">
          <h3>{selectedAlert.title}</h3>
          <p>Criticité : {selectedAlert.severity}</p>
          {selectedAlert.truckId && <p>Camion : {selectedAlert.truckId}</p>}
          {selectedAlert.message && <p>{selectedAlert.message}</p>}
          <button type="button" onClick={() => setSelectedId(null)}>Fermer</button>
        </div>
      )}
    </section>
  );
}