// utils/fareCalculator.js - Calculate approximate bus fares in Sri Lanka
/**
 * Sri Lanka Bus Fare Calculator
 * Based on typical SLTB and private operator pricing (approximate)
 */

const FARE_RATES = {
  // Base fare per km in LKR (Sri Lankan Rupees)
  normal: 2.5,        // Regular buses
  'semi-luxury': 3.5, // Semi-luxury buses
  luxury: 5.0,        // Luxury buses with AC
  expressway: 4.0     // Expressway services
};

// Minimum fare for short distances
const MINIMUM_FARE = {
  normal: 20,
  'semi-luxury': 30,
  luxury: 50,
  expressway: 40
};

// Additional charges
const AC_CHARGE = 10; // Extra for AC buses
const NIGHT_CHARGE = 15; // Extra for night services (10 PM - 6 AM)

/**
 * Calculate approximate fare for a bus journey
 * @param {number} distanceKm - Distance in kilometers
 * @param {string} busType - Type of bus ('normal', 'semi-luxury', 'luxury', 'expressway')
 * @param {boolean} hasAC - Whether the bus has air conditioning
 * @param {string} departureTime - Departure time in HH:MM format (optional)
 * @returns {number} Approximate fare in LKR
 */
function calculateFare(distanceKm, busType, hasAC = false, departureTime = null) {
  if (!distanceKm || distanceKm <= 0) return 0;

  // Get base rate for bus type
  const baseRate = FARE_RATES[busType] || FARE_RATES.normal;

  // Calculate base fare
  let fare = distanceKm * baseRate;

  // Apply minimum fare
  const minFare = MINIMUM_FARE[busType] || MINIMUM_FARE.normal;
  fare = Math.max(fare, minFare);

  // Add AC charge if applicable
  if (hasAC) {
    fare += AC_CHARGE;
  }

  // Add night charge if departure is between 10 PM and 6 AM
  if (departureTime && isNightService(departureTime)) {
    fare += NIGHT_CHARGE;
  }

  // Round to nearest 5 LKR (typical pricing)
  return Math.round(fare / 5) * 5;
}

/**
 * Check if departure time is during night hours
 * @param {string} time - Time in HH:MM format
 * @returns {boolean}
 */
function isNightService(time) {
  if (!time) return false;

  const [hours] = time.split(':').map(Number);
  return hours >= 22 || hours <= 6; // 10 PM to 6 AM
}

/**
 * Get fare breakdown for display
 * @param {number} distanceKm
 * @param {string} busType
 * @param {boolean} hasAC
 * @param {string} departureTime
 * @returns {object} Fare breakdown
 */
function getFareBreakdown(distanceKm, busType, hasAC = false, departureTime = null) {
  const baseRate = FARE_RATES[busType] || FARE_RATES.normal;
  const baseFare = distanceKm * baseRate;
  const minFare = MINIMUM_FARE[busType] || MINIMUM_FARE.normal;

  let totalFare = Math.max(baseFare, minFare);
  let breakdown = [];

  breakdown.push({
    label: 'Base fare',
    amount: Math.max(baseFare, minFare),
    description: `${distanceKm} km × LKR ${baseRate}/km (minimum LKR ${minFare})`
  });

  if (hasAC) {
    breakdown.push({
      label: 'AC charge',
      amount: AC_CHARGE,
      description: 'Air conditioning surcharge'
    });
    totalFare += AC_CHARGE;
  }

  if (departureTime && isNightService(departureTime)) {
    breakdown.push({
      label: 'Night service',
      amount: NIGHT_CHARGE,
      description: 'Additional charge for night travel (10 PM - 6 AM)'
    });
    totalFare += NIGHT_CHARGE;
  }

  return {
    total: Math.round(totalFare / 5) * 5,
    breakdown: breakdown,
    currency: 'LKR'
  };
}

/**
 * Get fare range for a route (min-max based on bus types available)
 * @param {number} distanceKm
 * @param {Array} availableBusTypes - Array of bus type objects with type and ac properties
 * @param {string} departureTime
 * @returns {object} Fare range
 */
function getFareRange(distanceKm, availableBusTypes = [], departureTime = null) {
  if (!availableBusTypes.length) {
    // Default range based on all bus types
    availableBusTypes = [
      { type: 'normal', ac: false },
      { type: 'semi-luxury', ac: false },
      { type: 'luxury', ac: true },
      { type: 'expressway', ac: true }
    ];
  }

  const fares = availableBusTypes.map(bus =>
    calculateFare(distanceKm, bus.type, bus.ac, departureTime)
  );

  return {
    min: Math.min(...fares),
    max: Math.max(...fares),
    currency: 'LKR',
    approximate: true
  };
}

module.exports = {
  calculateFare,
  getFareBreakdown,
  getFareRange,
  isNightService,
  FARE_RATES,
  MINIMUM_FARE
};