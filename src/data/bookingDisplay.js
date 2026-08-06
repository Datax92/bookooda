// Maps booking_service backend enums to display labels used across the UI.

export const SERVICE_TYPE_LABEL = {
  visa_filing: 'Visa',
  hotel: 'Hotel',
  flight: 'Flight',
  car_rental: 'Car Rental',
  local_trip: 'Tours',
  insurance: 'Insurance',
};

export const STATUS_LABEL = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  rejected: 'Rejected',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const SERVICE_TYPE_OPTIONS = Object.entries(SERVICE_TYPE_LABEL).map(([value, label]) => ({
  value,
  label,
}));

// agent_service only stores company_name (for company-type agents) — individual
// agents have no personal name field there (that lives in user_service), so we
// fall back to their city/type rather than a name that doesn't exist on the record.
export const agentDisplayName = (agent) => {
  if (!agent) return 'Agent';
  if (agent.company_name) return agent.company_name;
  if (agent.agent_type === 'individual') return `Individual agent · ${agent.city || 'Unknown city'}`;
  return agent.city ? `Agent · ${agent.city}` : 'Agent';
};