import { useState } from 'react';
import Modal from './modal.jsx';
import './CreateRoomModal.css';

const CreateRoomModal = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) return setError('Room name is required');
    setError('');
    setIsLoading(true);
    try {
      await onCreate(name.trim());
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleCreate();
  };

  return (
    <Modal title="Create a room" onClose={onClose}>
      <input
        type="text"
        placeholder="Room name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={handleKeyDown}
        autoFocus
      />
      {error && <p className="create-room-modal__error">{error}</p>}
      <div className="create-room-modal__actions">
        <button className="create-room-modal__cancel-btn" onClick={onClose}>
          Cancel
        </button>
        <button
          className="create-room-modal__create-btn"
          onClick={handleCreate}
          disabled={isLoading}
        >
          {isLoading ? 'Creating...' : 'Create'}
        </button>
      </div>
    </Modal>
  );
};

export default CreateRoomModal;