import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const INITIAL_PARCELS = [
  {
    trackingId: 'SP-1001',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135,
  },
  {
    trackingId: 'SP-1002',
    destinationCity: 'Delhi',
    weightKg: 3,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 110,
  },
  {
    trackingId: 'SP-1003',
    destinationCity: 'Pune',
    weightKg: 1.5,
    serviceType: 'standard',
    status: 'out-for-delivery',
    charge: 80,
  },
  {
    trackingId: 'SP-1004',
    destinationCity: 'Surat',
    weightKg: 4,
    serviceType: 'express',
    status: 'delivered',
    charge: 195,
  },
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_PARCELS);

  const handleCancel = (trackingId) => {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
  };

  return (
    <div className="page-container">
      <h2>My Parcels</h2>
      <div className="parcel-list">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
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
