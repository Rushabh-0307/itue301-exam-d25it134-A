import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    login({
      customer: { email },
      token: 'demo-token',
      role,
    });
    navigate(role === 'agent' ? '/agent' : '/my-parcels');
  };

  return (
    <div className="page-container">
      <h2>Login to SwiftParcel</h2>
      <form onSubmit={handleSubmit} className="form-card">
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@example.com"
            required
          />
        </label>

        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </label>

        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="customer">Customer</option>
            <option value="agent">Agent</option>
          </select>
        </label>

        <button type="submit" className="btn-primary">
          Login
        </button>
      </form>
    </div>
  );
}
