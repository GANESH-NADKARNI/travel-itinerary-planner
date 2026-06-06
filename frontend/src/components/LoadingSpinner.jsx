export default function LoadingSpinner({ message = "Crafting your perfect itinerary..." }) {
  return (
    <div className="loading-wrap">
      <div className="plane-loader">✈️</div>
      <h3>{message}</h3>
      <p>Researching the best spots, restaurants, and hidden gems ✨</p>
      <div className="loading-dots"><span/><span/><span/></div>
    </div>
  );
}
