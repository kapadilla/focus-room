import './dashboard-page.css';

const DashboardPage = ({ user, onLogout, onNavigate }) => {
  return (
    <div className="dashboard-page">
      <header className="dashboard-page__header">
        <h1 className="dashboard-page__logo">Focus Room</h1>
        <div className="dashboard-page__header-actions">
          <button onClick={() => onNavigate('/stats')} className="dashboard-page__nav-btn">
            Stats
          </button>
          <button onClick={onLogout} className="dashboard-page__logout-btn">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-page__main">
        <p className="dashboard-page__welcome">Welcome back, {user.username}</p>
        {/* M3 builds this out in Sprint 2 */}
      </main>
    </div>
  );
};

export default DashboardPage;