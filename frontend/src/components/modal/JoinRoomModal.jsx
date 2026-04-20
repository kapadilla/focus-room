import { useState } from 'react';
import Modal from './modal.jsx';
import './JoinRoomModal.css';

const JoinRoomModal = ({ onClose, onJoin }) => {
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleJoin = async () => {
    if (!inviteCode.trim()) return setError('Invite code is required');
    setError('');
    setIsLoading(true);
    try {
      await onJoin(inviteCode.trim().toUpperCase());
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleJoin();
  };

  return (
    <Modal title="Join a room" onClose={onClose}>
      <input
        type="text"
        placeholder="Enter invite code"
        value={inviteCode}
        onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
        onKeyDown={handleKeyDown}
        maxLength={8}
        autoFocus
      />
      {error && <p className="join-room-modal__error">{error}</p>}
      <div className="join-room-modal__actions">
        <button className="join-room-modal__cancel-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="join-room-modal__join-btn"
          onClick={handleJoin}
          disabled={isLoading}
        >
          {isLoading ? 'Joining...' : 'Join'}
        </button>
      </div>
    </Modal>
  );
};

export default JoinRoomModal;