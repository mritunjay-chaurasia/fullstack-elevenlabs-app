import React, { useState, useEffect } from 'react';
import Loader from '../components/Loader.jsx';
import Pagination from '../components/Pagination.jsx';
import { createUser, listUsers, updateUser, softDeleteUser } from '../apis/users.api.js';
import { addLog } from '../apis/logs.api.js';

export default function Users() {
  const [query, setQuery] = useState({ search: '', role: '', status: '', page: 1, limit: 10 });
  const [data, setData] = useState({ data: [], meta: { page: 1, limit: 10, total: 0, totalPages: 1 } });
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ id: null, name: '', email: '', role: 'user', status: 'active' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchData = React.useCallback(async () => {
    setLoading(true);
    try {
      const resp = await listUsers({ ...query });
      setData(resp);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      if (form.id) {
        await updateUser(form.id, { name: form.name, email: form.email, role: form.role, status: form.status });
        await addLog('user.update.ui', { id: form.id });
      } else {
        await createUser({ name: form.name, email: form.email, role: form.role, status: form.status });
        await addLog('user.create.ui', { email: form.email });
      }
      setForm({ id: null, name: '', email: '', role: 'user', status: 'active' });
      fetchData();
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (u) => {
    setForm({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status });
  };

  const onDelete = async (id) => {
    if (!confirm('Soft delete this user?')) return;
    await softDeleteUser(id);
    fetchData();
  };

  return (
    <div>
      <h2>Users</h2>

      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        <input placeholder="Search name/email" value={query.search} onChange={(e) => setQuery(q => ({ ...q, search: e.target.value, page: 1 }))} />
        <select value={query.role} onChange={(e) => setQuery(q => ({ ...q, role: e.target.value, page: 1 }))}>
          <option value="">All roles</option>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
        <select value={query.status} onChange={(e) => setQuery(q => ({ ...q, status: e.target.value, page: 1 }))}>
          <option value="">All status</option>
          <option value="active">active</option>
          <option value="inactive">inactive</option>
        </select>
        <button onClick={() => fetchData()}>Apply</button>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, maxWidth: 600, marginBottom: 16 }}>
        <h3>{form.id ? 'Edit User' : 'Add User'}</h3>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} required />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} required />
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={form.role} onChange={(e) => setForm(f => ({ ...f, role: e.target.value }))}>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
          <select value={form.status} onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="active">active</option>
            <option value="inactive">inactive</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button disabled={saving}>{saving ? 'Saving...' : (form.id ? 'Update' : 'Create')}</button>
          {form.id && <button type="button" onClick={() => setForm({ id: null, name: '', email: '', role: 'user', status: 'active' })}>Cancel</button>}
        </div>
        {error && <div style={{ color: 'red' }}>{error}</div>}
      </form>

      {loading ? <Loader /> : (
        <>
          <table border="1" cellPadding="6" style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.status}</td>
                  <td>{new Date(u.created_at).toLocaleString()}</td>
                  <td>
                    <button onClick={() => onEdit(u)}>Edit</button>{' '}
                    <button onClick={() => onDelete(u.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages || 1}
            onChange={(p) => setQuery(q => ({ ...q, page: p }))}
          />
        </>
      )}
    </div>
  );
}

