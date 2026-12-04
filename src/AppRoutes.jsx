import { Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import LoginForm from "./components/LoginForm";
import AppShell from "./components/AppShell";
import AdminLayout from "./components/AdminLayout";
import DriverLayout from "./components/DriverLayout";
import MyTrips from "./components/MyTrips";
import MyTripDetail from "./components/MyTripDetail";
import UserList from "./components/UserList";
import ChauffeurSelect from "./components/ChauffeurSelect";
import MaintenancePage from "./components/MaintenancePage";
import TruckTiresPage from "./components/TruckTiresPage";
import AnalyticsPage from "./components/AnalyticsPage";
import { archiveItem, assignTrip, createItem, getItem, getList, updateItem } from "./api";

function home(session) {
  if (!session) return "/login";
  return session.role === "admin" ? "/admin" : session.role === "chauffeur" ? "/chauffeur" : "/403";
}
function RequireRole({ session, role, children }) {
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== role) return <Navigate to="/403" replace />;
  return children;
}

const fields = {
  camions: [["immatriculation", "Immatriculation"], ["marque", "Marque"], ["modele", "Modele"], ["kilometrage", "Kilometrage", "number"]],
  remorques: [["immatriculation", "Immatriculation"], ["capacite", "Capacite", "number"], ["kilometrage", "Kilometrage", "number"]],
  trajets: [["siteDepart", "Depart"], ["siteArrivee", "Arrivee"], ["marchandise", "Marchandise"], ["dateDepartPrevue", "Depart prevu", "datetime-local"], ["dateArriveePrevue", "Arrivee prevue", "datetime-local"]],
};
function title(item) {
  return item.immatriculation || `${item.siteDepart} → ${item.siteArrivee}`;
}
function ResourceList({ resource }) {
  const [state, setState] = useState({ loading: true, items: [], error: "" });
  useEffect(() => {
    const controller = new AbortController();
    getList(resource, { signal: controller.signal }).then(
      (items) => setState({ loading: false, items, error: "" }),
      (err) => { if (err.name !== "AbortError") setState({ loading: false, items: [], error: err.message }); },
    );
    return () => controller.abort();
  }, [resource]);
  return <section>
    <h2>{resource}</h2>
    <Link to={`/admin/${resource}/nouveau`}>+ Nouveau</Link>
    {state.loading && <p role="status">Chargement...</p>}
    {state.error && <p role="alert" className="error">{state.error}</p>}
    {!state.loading && !state.error && !state.items.length && <p>Aucun resultat.</p>}
    <ul className="item-list">{state.items.map((item) => <li key={item._id} className="item">
      <Link to={`/admin/${resource}/${item._id}`}>{title(item)}</Link>
      <span className="role-badge">{item.statut}</span>
      {resource === "camions" && (
        <Link to={`/admin/camions/${item._id}/pneus`}>Pneus</Link>
      )}
    </li>)}</ul>
  </section>;
}
function ResourceForm({ resource, initial, onSaved }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const body = Object.fromEntries(fields[resource].map(([name, , type]) => {
      const value = values.get(name);
      return [name, type === "number" ? Number(value) : type === "datetime-local" ? new Date(value).toISOString() : value.trim()];
    }));
    if (resource !== "trajets") body.statut = values.get("statut");
    if (resource === "trajets") body.chauffeur = values.get("chauffeur");
    setSaving(true);
    setError("");
    try {
      const result = initial
        ? await updateItem(resource, initial._id, body)
        : await createItem(resource, body);
      if (onSaved) onSaved(result);
      else navigate(`/admin/${resource}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }
  return <form className="user-form" onSubmit={submit} aria-busy={saving}>
    <h2>{initial ? `Modifier ${resource}` : `Nouveau ${resource}`}</h2>
    {fields[resource].map(([name, label, type]) => <div key={name}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type || "text"}
        defaultValue={initial?.[name] ?? ""}
        required={name !== "kilometrage"}
        disabled={saving}
      />
    </div>)}
    {resource !== "trajets" && <>
      <label htmlFor="statut">Statut</label>
      <select id="statut" name="statut" defaultValue={initial?.statut || "disponible"} disabled={saving}>
        <option value="disponible">Disponible</option>
        <option value="en_mission">En mission</option>
        <option value="maintenance">Maintenance</option>
        <option value="archive">Archivé</option>
      </select>
    </>}
    {resource === "trajets" && <ChauffeurSelect defaultValue={initial?.chauffeurId || ""} disabled={saving} />}
    {error && <p role="alert" className="error">{error}</p>}
    <div className="form-actions">
      <button type="submit" disabled={saving}>{saving ? "Enregistrement..." : "Enregistrer"}</button>
      <button type="button" onClick={() => navigate(-1)} disabled={saving}>Annuler</button>
    </div>
  </form>;
}

function ResourceNew({ resource }) {
  const navigate = useNavigate();
  return <ResourceForm resource={resource} onSaved={() => navigate(`/admin/${resource}`)} />;
}

function ResourceDetail({ resource }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, item: null, error: "" });
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, item: null, error: "" });
    getItem(resource, id, { signal: controller.signal }).then(
      (data) => setState({ loading: false, item: data[resource.slice(0, -1)] || data.item || data, error: "" }),
      (err) => { if (err.name !== "AbortError") setState({ loading: false, item: null, error: err.message }); },
    );
    return () => controller.abort();
  }, [resource, id]);

  async function handleArchive() {
    if (!window.confirm("Archiver cet élément ?")) return;
    setDeleting(true);
    try {
      await archiveItem(resource, id);
      navigate(`/admin/${resource}`);
    } catch (err) {
      setState((s) => ({ ...s, error: err.message }));
      setDeleting(false);
    }
  }

  if (state.loading) return <p role="status">Chargement...</p>;
  if (state.error) return <p role="alert" className="error">{state.error}</p>;
  if (!state.item) return null;

  return <section className="detail-panel">
    <h2>{title(state.item)}</h2>
    <pre>{JSON.stringify(state.item, null, 2)}</pre>
    <ResourceForm
      resource={resource}
      initial={state.item}
      onSaved={(updated) => {
        setState((s) => ({ ...s, item: updated[resource.slice(0, -1)] || updated.item || updated }));
      }}
    />
    <div className="form-actions">
      <button type="button" onClick={handleArchive} disabled={deleting}>
        {deleting ? "Archivage..." : "Archiver"}
      </button>
    </div>
    <Link to={`/admin/${resource}`}>Retour</Link>
  </section>;
}

export default function AppRoutes({ session, onLogin, onLogout, loading, error }) {
  return <Routes>
    <Route path="/login" element={
      session ? <Navigate to={home(session)} replace /> :
        <LoginForm onLogin={onLogin} loading={loading} error={error} />
    } />
    <Route path="/403" element={<p className="error">Accès refusé</p>} />
    <Route path="/admin" element={
      <RequireRole session={session} role="admin">
        <AppShell user={session?.user} onLogout={onLogout}>
          <AdminLayout />
        </AppShell>
      </RequireRole>
    }>
      <Route index element={<p>Bienvenue dans l'espace Admin</p>} />
      <Route path="utilisateurs" element={<UserList />} />
      <Route path="camions" element={<ResourceList resource="camions" />} />
      <Route path="camions/nouveau" element={<ResourceNew resource="camions" />} />
      <Route path="camions/:id" element={<ResourceDetail resource="camions" />} />
      <Route path="camions/:id/pneus" element={<TruckTiresPage />} />
      <Route path="remorques" element={<ResourceList resource="remorques" />} />
      <Route path="remorques/nouveau" element={<ResourceNew resource="remorques" />} />
      <Route path="remorques/:id" element={<ResourceDetail resource="remorques" />} />
      <Route path="trajets" element={<ResourceList resource="trajets" />} />
      <Route path="trajets/nouveau" element={<ResourceNew resource="trajets" />} />
      <Route path="trajets/:id" element={<ResourceDetail resource="trajets" />} />
      <Route path="maintenance" element={<MaintenancePage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
    </Route>
    <Route path="/chauffeur" element={
      <RequireRole session={session} role="chauffeur">
        <AppShell user={session?.user} onLogout={onLogout}>
          <DriverLayout />
        </AppShell>
      </RequireRole>
    }>
      <Route index element={<p>Bienvenue dans l'espace Chauffeur</p>} />
      <Route path="trajets" element={<MyTrips />} />
      <Route path="trajets/:id" element={<MyTripDetail />} />
    </Route>
    <Route path="*" element={<Navigate to={home(session)} replace />} />
  </Routes>;
}