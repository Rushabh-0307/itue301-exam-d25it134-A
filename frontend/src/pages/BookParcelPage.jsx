import { useState } from 'react';

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [submittedMessage, setSubmittedMessage] = useState('');

  const numericWeight = Number(weightKg) > 0 ? Number(weightKg) : 0;
  const baseCharge = 50 + 20 * numericWeight;
  const estimatedCharge =
    serviceType === 'express' ? Math.round(baseCharge * 1.5) : Math.round(baseCharge);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmittedMessage(
      `Parcel booked from ${originHub} to ${destinationCity} (${serviceType}) - Estimated Charge: ₹${estimatedCharge}`
    );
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

        <button type="submit" className="btn-primary">
          Book Parcel
        </button>
      </form>

      {submittedMessage && <p className="status-message">{submittedMessage}</p>}
    </div>
  );
}
