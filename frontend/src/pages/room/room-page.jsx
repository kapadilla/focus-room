import './room-page.css';

const RoomPage = ({ user, roomId, onNavigate }) => {
  return (
    <div className="room-page">
      <header className="room-page__header">
        <button className="room-page__back-btn" onClick={() => onNavigate('/dashboard')}>
          Back
        </button>
        <h2 className="room-page__title">Room</h2>
      </header>

      <main className="room-page__main">
        {/* M4 builds the timer + member sidebar in Sprint 2 */}
      </main>
    </div>
  );
};

export default RoomPage;