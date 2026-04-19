import './room-card.css';

const StatusDot = ({ status }) => (
  <span className={`room-card__dot room-card__dot--${status}`} />
);

const RoomCard = ({ room, onJoin }) => {
  const isActive = room.status === 'active';

  return (
    <div className="room-card">
      <div className="room-card__top">
        <span className="room-card__name">{room.name}</span>
        <StatusDot status={room.status} />
      </div>
      <p className="room-card__code">#{room.invite_code}</p>
      <div className="room-card__footer">
        <button
          className="room-card__join-btn"
          onClick={() => onJoin(room)}
          disabled={!isActive}
        >
          Join
        </button>
      </div>
    </div>
  );
};

export default RoomCard;