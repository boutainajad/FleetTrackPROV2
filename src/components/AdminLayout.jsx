import { NavLink, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setTableDensity, selectTableDensity } from "../app/uiSlice";

export default function AdminLayout() {
  const dispatch = useDispatch();
  const density = useSelector(selectTableDensity);

  function toggleDensity() {
    dispatch(setTableDensity(density === "compact" ? "comfortable" : "compact"));
  }

  return (
    <div className={`admin-layout density-${density}`}>
      <nav className="admin-menu" aria-label="Administration">
        <NavLink to="/admin" end className="menu-btn">Accueil</NavLink>
        <NavLink to="/admin/utilisateurs" className="menu-btn">Utilisateurs</NavLink>
        <NavLink to="/admin/camions" className="menu-btn">Camions</NavLink>
        <NavLink to="/admin/remorques" className="menu-btn">Remorques</NavLink>
        <NavLink to="/admin/trajets" className="menu-btn">Trajets</NavLink>
        <NavLink to="/admin/maintenance" className="menu-btn">Maintenance</NavLink>
        <NavLink to="/admin/analytics" className="menu-btn">Analytics</NavLink>

        <button
          type="button"
          className="menu-btn"
          onClick={toggleDensity}
          aria-label="Changer la densité des tableaux"
        >
          Densité : {density === "compact" ? "Compacte" : "Confortable"}
        </button>
      </nav>
      <div className="admin-content"><Outlet /></div>
    </div>
  );
}