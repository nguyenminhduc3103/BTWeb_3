import './index.css';
import { useEffect, useState } from "react";
import axios from "axios";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
}

const API = "https://jsonplaceholder.typicode.com/users";

export default function App() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState<string>('');
  const [showForm, setShowForm] = useState<boolean>(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [page, setPage] = useState<number>(1);
  const perPage = 5;

  useEffect(() => { loadUsers(); }, []);

  async function loadUsers() {
    try {
      const res = await axios.get<User[]>(API);
      setUsers(res.data);
    } catch (e) { alert('Load failed'); }
  }

  function filteredUsers() {
    return users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));
  }

  function openForm(user: User | null = null) {
    if (user) {
      setEditing(user.id);
      setFormData({ name: user.name, email: user.email, phone: user.phone });
    } else {
      setEditing(null);
      setFormData({ name: '', email: '', phone: '' });
    }
    setShowForm(true);
  }

  function closeForm() { setShowForm(false); }

  async function saveUser(e: React.FormEvent) {
    e.preventDefault();
    const data = { ...formData };
    if (editing) {
      await axios.put(`${API}/${editing}`, data);
      setUsers(users.map(u => u.id === editing ? { ...u, ...data } : u));
    } else {
      await axios.post(API, data);
      setUsers([...users, { id: Date.now(), ...data }]);
    }
    closeForm();
  }

  async function removeUser(id: number) {
    await axios.delete(`${API}/${id}`);
    setUsers(users.filter(u => u.id !== id));
  }

  const totalPages = Math.ceil(filteredUsers().length / perPage);
  const pageItems = filteredUsers().slice((page - 1) * perPage, page * perPage);

  return (
    <div className="app-container">
      <h1 className="app-title">BT_WEB_3</h1>

      <div className="search-bar">
        <input
          className="search-input"
          placeholder="Search by name..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <button className="btn-add" onClick={() => openForm(null)}>Add User</button>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {pageItems.map(u => (
            <tr key={u.id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>
                <button className="btn-edit" onClick={() => openForm(u)}>Edit</button>
                <button className="btn-delete" onClick={() => removeUser(u.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        {Array.from({ length: totalPages }).map((_, i) => (
          <button
            key={i}
            className={`page-btn ${i + 1 === page ? 'active' : ''}`}
            onClick={() => setPage(i + 1)}
          >{i + 1}</button>
        ))}
      </div>

      {showForm && (
        <div className="modal-bg">
          <div className="modal-box">
            <h2>{editing ? 'Edit User' : 'Add User'}</h2>
            <form onSubmit={saveUser}>
              <input className="form-input" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <input className="form-input" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
              <input className="form-input" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              <div className="modal-actions">
                <button className="form-btn-save" type="submit">Save</button>
                <button className="form-btn-cancel" type="button" onClick={closeForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
