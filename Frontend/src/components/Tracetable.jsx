export default function TraceTable({ traces }) {
  if (!traces || traces.length === 0) {
    return <div className="muted">No traces yet.</div>;
  }

  return (
    <div className="overflow-auto table-container card-light">
      <table className="min-w-full divide-y">
        <thead className="text-gray-700">
          <tr>
            <th className="px-3 py-2 text-left text-sm">Time</th>
            <th className="px-3 py-2 text-left text-sm">User</th>
            <th className="px-3 py-2 text-left text-sm">Bot</th>
            <th className="px-3 py-2 text-left text-sm">Category</th>
            <th className="px-3 py-2 text-left text-sm">Response (ms)</th>
          </tr>
        </thead>
        <tbody className="divide-y text-gray-800">
          {traces.map((t) => (
            <tr key={t.id} className="hover:bg-gray-50">
              <td className="px-3 py-2 text-sm">
                {t.timestamp ? new Date(t.timestamp).toLocaleString() : "-"}
              </td>
              <td className="px-3 py-2 text-sm">{t.user_message}</td>
              <td className="px-3 py-2 text-sm">{t.bot_response}</td>
              <td className="px-3 py-2 text-sm">{t.category}</td>
              <td className="px-3 py-2 text-sm">{t.response_time_ms}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
