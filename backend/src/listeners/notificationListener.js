const parcelEvents = require('../events/parcelEvents');

let isRegistered = false;

function registerNotificationListeners() {
  if (isRegistered) return;
  isRegistered = true;

  parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, customerEmail }) => {
    try {
      console.log(
        `[NOTIFY] start ${new Date().toISOString()} - Sending SMS to ${customerEmail} for ${trackingId} (${destinationCity})`
      );

      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(
        `[NOTIFY] done ${new Date().toISOString()} - SMS sent for ${trackingId}`
      );
    } catch (err) {
      console.error(`[NOTIFY] error ${new Date().toISOString()} - ${err.message}`);
    }
  });
}

module.exports = { registerNotificationListeners };
