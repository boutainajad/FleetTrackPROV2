import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { selectTableDensity } from "../app/uiSlice";
import { getReportsV1, getEcoPerformance, getTiresHealth } from "../api";

function ReportSection({ title, queryKey, queryFn, children }) {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey,
    queryFn,
  });

  return (
    <section className="report-card">
      <header className="report-card-header">
        <h3>{title}</h3>
        <button type="button" onClick={() => refetch()} disabled={isFetching}>
          {isFetching ? "Actualisation..." : "Nouvel essai"}
        </button>
      </header>

      {isLoading && <p role="status">Chargement...</p>}

      {error && (
        <div role="alert" className="error-block">
          <p className="error">{error.message}</p>
          <button type="button" onClick={() => refetch()}>Réessayer</button>
        </div>
      )}

      {!isLoading && !error && children(data)}
    </section>
  );
}

function V1Table({ data, density }) {
  const rows = Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : [];
  if (rows.length === 0) return <p>Aucune donnée pour la période.</p>;

  return (
    <table className={`data-table density-${density}`}>
      <thead>
        <tr>
          <th>Trajet</th>
          <th>Kilométrage</th>
          <th>Carburant (L)</th>
          <th>Coût</th>
          <th>Maintenance</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row._id || row.tripId || row.id}>
            <td>{row.siteDepart ? `${row.siteDepart} → ${row.siteArrivee}` : row.tripId}</td>
            <td>{row.kilometrage ?? "—"} km</td>
            <td>{row.carburantLitres ?? "—"}</td>
            <td>{row.cout != null ? `${row.cout} €` : "—"}</td>
            <td>{row.maintenance != null ? `${row.maintenance} €` : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function EcoPerformance({ data }) {
  if (!data) return <p>Aucune donnée.</p>;
  return (
    <div className="metric-grid">
      <div className="metric">
        <span className="metric-label">Consommation moyenne</span>
        <span className="metric-value">{data.averageConsumption ?? "—"} L/100km</span>
      </div>
      <div className="metric">
        <span className="metric-label">Score d'éco-conduite</span>
        <span className="metric-value">{data.ecoScore ?? "—"}</span>
      </div>
      <div className="metric">
        <span className="metric-label">Chauffeurs évalués</span>
        <span className="metric-value">{data.driverCount ?? "—"}</span>
      </div>
    </div>
  );
}

function TiresHealth({ data }) {
  if (!data) return <p>Aucune donnée.</p>;

  const matrix = data.matrix || data.trucks || [];
  if (!Array.isArray(matrix) || matrix.length === 0) {
    return <p>Aucune donnée de matrice.</p>;
  }

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Camion</th>
          <th>Pneus à risque</th>
          <th>Projection</th>
        </tr>
      </thead>
      <tbody>
        {matrix.map((row) => (
          <tr key={row.truckId || row._id}>
            <td>{row.truckId || row.immatriculation || "—"}</td>
            <td>{row.atRiskCount ?? row.riskCount ?? "—"}</td>
            <td>{row.projectionKm != null ? `${row.projectionKm} km` : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function ReportsPage() {
  const density = useSelector(selectTableDensity);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const params = { startDate, endDate };

  return (
    <section>
      <h2>Rapports & analyses</h2>

      <div className="filter-row">
        <label htmlFor="report-start">Début</label>
        <input
          id="report-start"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <label htmlFor="report-end">Fin</label>
        <input
          id="report-end"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      <ReportSection
        title="Rapports v1 — kilométrage, carburant, coût, maintenance"
        queryKey={["private", "reports", "v1", { startDate, endDate }]}
        queryFn={({ signal }) => getReportsV1(params, { signal })}
      >
        {(data) => <V1Table data={data} density={density} />}
      </ReportSection>

      <ReportSection
        title="Éco-conduite (v2)"
        queryKey={["private", "analytics", "eco-performance", { startDate, endDate }]}
        queryFn={({ signal }) => getEcoPerformance(params, { signal })}
      >
        {(data) => <EcoPerformance data={data?.data ?? data} />}
      </ReportSection>

      <ReportSection
        title="Matrice pneus (v2)"
        queryKey={["private", "analytics", "tires-health", { startDate, endDate }]}
        queryFn={({ signal }) => getTiresHealth(params, { signal })}
      >
        {(data) => <TiresHealth data={data?.data ?? data} />}
      </ReportSection>
    </section>
  );
}