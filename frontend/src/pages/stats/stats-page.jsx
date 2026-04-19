import './stats-page.css';

const StatsPage = ({ user, onNavigate }) => {
  return (
    <div className="stats-page">
      <header className="stats-page__header">
        <button className="stats-page__back-btn" onClick={() => onNavigate('/dashboard')}>
          Home
        </button>
        <h2 className="stats-page__title">My Stats</h2>
      </header>

      <main className="stats-page__main">
        {/* M3 builds this out in Sprint 3 */}
      </main>
    </div>
  );
};

export default StatsPage;