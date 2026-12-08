import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchParcels() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch parcels');
        }

        if (!ignore) {
          const list = Array.isArray(data) ? data : data.parcels || [];
          setParcels(list);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to fetch parcels');
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchParcels();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setError('');
    const target = parcels.find((p) => p.trackingId === trackingId);
    const parcelId = target?._id || trackingId;

    try {
      const response = await fetch(`${API_URL}/api/v1/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || 'Failed to cancel parcel');
      }

      const updatedParcel = data.parcel || data;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel.trackingId === trackingId
            ? { ...parcel, ...updatedParcel, status: updatedParcel.status || 'cancelled' }
            : parcel
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to cancel parcel');
    }
  };

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <label className="filter-label">
          Status:
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p>Loading parcels...</p>}
      {error && <p className="error-message">{error}</p>}
      {!loading && !error && filteredParcels.length === 0 && (
        <p>No parcels found.</p>
      )}

      <div className="parcel-list">
        {filteredParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id || parcel.trackingId}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
