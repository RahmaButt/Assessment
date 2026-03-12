import { Link } from "react-router-dom";
import TraceTable from "../components/TraceTable";
import { useEffect, useState } from "react";
import axios from "axios";

export default function TracesPage() {
  const [traces, setTraces] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const t = await axios.get("http://localhost:8000/traces");
        setTraces(t.data || []);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-semibold">Traces</h1>
        <Link to="/dashboard" className="px-3 py-1 bg-gray-200 rounded">
          Dashboard
        </Link>
      </div>

      <div className="card-light">
        <TraceTable traces={traces} />
      </div>
    </div>
  );
}
