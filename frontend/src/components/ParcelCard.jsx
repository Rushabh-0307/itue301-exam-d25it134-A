const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || 'grey';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <strong>{trackingId}</strong>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="badge-express">EXPRESS</span>}
          <span className="badge-status" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <p>Destination: {destinationCity}</p>
        <p>Weight: {weightKg} kg</p>
        <p>Charge: ₹{charge}</p>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
