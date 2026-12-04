import { useParams, Link } from "react-router-dom";
import TireList from "./TireList";

export default function TruckTiresPage() {
  const { id } = useParams();
  return (
    <section>
      <Link to="/admin/camions">← Retour aux camions</Link>
      <h2>Pneus du camion {id}</h2>
      <TireList truckId={id} />
    </section>
  );
}