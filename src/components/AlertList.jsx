import { memo } from "react";

function AlertList({ alerts, selectedId, onSelectAlert, density }) {
  if (alerts.length === 0) {
    return <p>Aucune alerte pour ce filtre.</p>;
  }

  return (
    <ul className={`item-list density-${density}`}>
      {alerts.map((alert) => (
        <li
          key={alert._id}
          className={selectedId === alert._id ? "item selected" : "item"}
          onClick={() => onSelectAlert(alert._id)}
        >
          <strong>{alert.title}</strong>
          <span className={`role-badge severity-${alert.severity}`}>
            {alert.severity}
          </span>
          {alert.truckId && <span className="hint">Camion : {alert.truckId}</span>}
        </li>
      ))}
    </ul>
  );
}

export default memo(AlertList);