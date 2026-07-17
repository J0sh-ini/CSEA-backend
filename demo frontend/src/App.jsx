import { useState } from 'react';

const API = '/api';

function App() {
  const [token, setToken] = useState('');
  const [role, setRole] = useState('student');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: 'Demo Student',
    email: 'sample@email.com',
    password: 'secret123',
    registration_number: '2024103521',
    college: 'CEG',
    department: 'CSE',
    year: '3',
    contact_no: '9876543210',
  });

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const request = async (path, options = {}) => {
    setLoading(true);
    try {
      const res = await fetch(API + path, {
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...options,
      });
      const data = await res.json();
      setResult(JSON.stringify(data, null, 2));
    } catch (err) {
      setResult(JSON.stringify({ error: err.message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  const loginStudent = () => request('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.email, password: form.password }) });
  const loginAdmin = () => request('/auth/admin/login', { method: 'POST', body: JSON.stringify({ email: form.email, password: form.password }) });
  const registerStudent = () => request('/auth/register', { method: 'POST', body: JSON.stringify(form) });
  const getProfile = () => request('/auth/profile');
  const listEvents = () => request('/events');
  const listAllEvents = () => request('/events/all');
  const createEvent = () => request('/events', { method: 'POST', body: JSON.stringify({ event_name: 'Demo Event -67', date: '2025-08-01', time: '09:00', description: 'past event' }) });

  return (
    <div className="app">
      <h1>CSEA Demo Frontend</h1>

      <div className="panel">
        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <label>
          Name
          <input value={form.name} onChange={(e) => setField('name', e.target.value)} />
        </label>
        <label>
          Email
          <input value={form.email} onChange={(e) => setField('email', e.target.value)} />
        </label>
        <label>
          Password
          <input value={form.password} onChange={(e) => setField('password', e.target.value)} type="password" />
        </label>
        {role === 'student' && (
          <>
            <label>
              Registration Number
              <input value={form.registration_number} onChange={(e) => setField('registration_number', e.target.value)} />
            </label>
            <label>
              College
              <input value={form.college} onChange={(e) => setField('college', e.target.value)} />
            </label>
            <label>
              Department
              <input value={form.department} onChange={(e) => setField('department', e.target.value)} />
            </label>
            <label>
              Year
              <input value={form.year} onChange={(e) => setField('year', e.target.value)} />
            </label>
            <label>
              Contact Number
              <input value={form.contact_no} onChange={(e) => setField('contact_no', e.target.value)} />
            </label>
          </>
        )}
        <button onClick={() => setToken('')}>Clear token</button>
      </div>

      <div className="buttons">
        <button onClick={registerStudent}>Register Student</button>
        <button onClick={loginStudent}>Login Student</button>
        <button onClick={loginAdmin}>Login Admin</button>
        <button onClick={getProfile}>Get Profile</button>
        <button onClick={listEvents}>List Upcoming Events</button>
        <button onClick={listAllEvents}>List All Events (Admin)</button>
        <button onClick={createEvent}>Create Event (Admin)</button>
      </div>

      <div className="panel">
        <h2>Token</h2>
        <textarea value={token} onChange={(e) => setToken(e.target.value)} rows={4} />
      </div>

      <div className="panel">
        <h2>Response</h2>
        <pre>{loading ? 'Loading...' : result}</pre>
      </div>
    </div>
  );
}

export default App;
