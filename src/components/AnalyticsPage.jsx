import { useState } from "react";
import { useSelector } from "react-redux";
import { selectTableDensity } from "../app/uiSlice";
import {
  getReports,
  getEcoPerformance,
  getTiresHealth,
  getFinancialEsg,
  getFleetUtilization,
} from "../api";
import AnalyticsCard from "./AnalyticsCard";

export default function AnalyticsPage() {
  const density = useSelector(selectTableDensity);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  function applyFilters() {
    // The queries will automatically re-run because the queryKey changes
  }

  return (
    <section>
      <h2>Rapports & Analytics</h2>

      <div className="filter-row" style={{ marginBottom: 16, padding: 12, background: "#f9f9f9", borderRadius: 8 }}>
        <label htmlFor="start-date">Du :</label>
        <input
          id="start-date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />

        <label htmlFor="end-date">Au :</label>
        <input
          id="end-date"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />

        <button type="button" onClick={applyFilters}>Appliquer</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <AnalyticsCard
          title="Rapports de flotte (v1)"
          queryKey={["private", "analytics", "reports"]}
          queryFn={({ signal }) => getReports(undefined, undefined, { signal })}
        />

        <AnalyticsCard
          title="Éco-conduite (v2)"
          queryKey={["private", "analytics", "eco"]}
          queryFn={({ signal }) => getEcoPerformance({ signal })}
        />

        <AnalyticsCard
          title="Matrice de santé des pneus (v2)"
          queryKey={["private", "analytics", "tires"]}
          queryFn={({ signal }) => getTiresHealth({ signal })}
        />

        <AnalyticsCard
          title="Rentabilité et ESG (v2)"
          queryKey={["private", "analytics", "financial", { startDate, endDate }]}
          queryFn={({ signal }) => getFinancialEsg(startDate, endDate, { signal })}
        />

        <AnalyticsCard
          title="Utilisation de la flotte (v2)"
          queryKey={["private", "analytics", "utilization"]}
          queryFn={({ signal }) => getFleetUtilization({ signal })}
        />
      </div>
    </section>
  );
}