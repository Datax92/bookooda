// New agents have no rating, price history or reply time yet: these say so in words.
export const priceText = (agent) => (agent.startingPrice ? `PKR ${agent.startingPrice.toLocaleString('en-US')}` : 'Ask for price');
export const ratingText = (agent) => (agent.rating ? `${agent.rating} (${agent.reviews})` : 'New');
export const experienceText = (agent) => agent.experience.toLowerCase();
