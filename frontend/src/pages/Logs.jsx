import React, { useState, useEffect } from 'react';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import { listLogs } from '../apis/logs.api.js';

export default function Logs() {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ data: [], meta: { page: 1, limit: 10, total: 0 } });
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const resp = await listLogs({ page, limit: 10 });
      setData(resp);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page]);

  return (
    <div>
      <h2>Activity Logs</h2>
      {loading ? <Loader /> : (
        <>
          <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr>
                <th>Action</th>
                <th>Details</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map(log => (
                <tr key={log.id}>
                  <td>{log.action}</td>
                  <td><pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{JSON.stringify(log.details, null, 2)}</pre></td>
                  <td>{new Date(log.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={data.meta.page}
            totalPages={Math.ceil((data.meta.total || 0) / 10)}
            onChange={setPage}
          />
        </>
      )}
    </div>
  );
}

