import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const numericWeight = Number(weightKg) > 0 ? Number(weightKg) : 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge =
    serviceType === 'express' ? Math.round(baseCharge * 1.5) : Math.round(baseCharge);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTrackingId('');

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHub,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Failed to book parcel');
      }

      const createdTrackingId = data.trackingId || data.parcel?.trackingId;
      setTrackingId(createdTrackingId || '');
      setOriginHub('');
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Failed to book parcel');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h2>Book a Parcel</h2>
      <form onSubmit={handleSubmit} className="form-card">
        <label>
          Origin Hub
          <input
            type="text"
            value={originHub}
            onChange={(e) => setOriginHub(e.target.value)}
            placeholder="e.g. Ahmedabad"
            required
          />
        </label>

        <label>
          Destination City
          <input
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Mumbai"
            required
          />
        </label>

        <label>
          Weight (kg)
          <input
            type="number"
            min="0.1"
            step="0.1"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="e.g. 2.5"
            required
          />
        </label>

        <label>
          Service Type
          <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>

        <p className="charge-preview">
          Estimated Charge: <strong>₹{estimatedCharge}</strong>
        </p>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Booking...' : 'Book Parcel'}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}
      {trackingId && (
        <p className="status-message">
          Parcel booked! Tracking ID: <strong>{trackingId}</strong>
        </p>
      )}
    </div>
  );
}
