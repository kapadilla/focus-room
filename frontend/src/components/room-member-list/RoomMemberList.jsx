import { useState, useEffect } from 'react';
import { formatDuration } from '../../utils/date-utils.js';
import './RoomMemberList.css';

const STATUS_LABELS = { active: 'focusing', idle: 'idle' };

const MemberTimer = ({ startedAt, targetSeconds, remainingSeconds, isPaused }) => {
  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (!targetSeconds) {
      return 0;
    }
    
    // If paused, use remainingSeconds directly
    if (isPaused) {
      return remainingSeconds ? parseInt(remainingSeconds) : 0;
    }
    
    // If actively running, calculate from startedAt
    if (startedAt) {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, Number(targetSeconds) - elapsed);
      return remaining;
    }
    
    return 0;
  });

  useEffect(() => {
    if (!targetSeconds) {
      return;
    }

    // If paused, just show the remaining time without counting down
    if (isPaused) {
      setSecondsLeft(remainingSeconds ? parseInt(remainingSeconds) : 0);
      return;
    }

    // If actively running, calculate and set up countdown
    if (startedAt) {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const initial = Math.max(0, Number(targetSeconds) - elapsed);
      setSecondsLeft(initial);

      // Set up interval to decrement
      const interval = setInterval(() => {
        setSecondsLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [startedAt, targetSeconds, remainingSeconds, isPaused]);

  return <span className="member-timer">{formatDuration(secondsLeft)}</span>;
};

const MemberItem = ({ member, isCurrentUser }) => (
  <div className="member-item">
    <div className="member-avatar">
      {(member.username || 'U').charAt(0).toUpperCase()}
    </div>
    <div className="member-info">
      <span className="member-name">
        {member.username || 'Unknown'}{isCurrentUser ? ' (you)' : ''}
      </span>
      <span className={`member-status member-status--${member.status}`}>
        {STATUS_LABELS[member.status] || member.status}
      </span>
    </div>
    {!isCurrentUser && member.targetSeconds && (
      member.status === 'active' && member.startedAt ? (
        <MemberTimer startedAt={member.startedAt} targetSeconds={member.targetSeconds} remainingSeconds={member.remainingSeconds} isPaused={false} />
      ) : member.status === 'idle' && member.remainingSeconds ? (
        <MemberTimer startedAt={0} targetSeconds={member.remainingSeconds} remainingSeconds={member.remainingSeconds} isPaused={true} />
      ) : null
    )}
    {member.role === 'host' && (
      <span className="member-host-badge">host</span>
    )}
  </div>
);

const RoomMemberList = ({ members, userId }) => (
  <div className="member-list">
    <h3 className="member-list__title">
      {members.length} {members.length === 1 ? 'person' : 'people'} in this room
    </h3>
    <div className="member-list__items">
      {members.map((member) => (
        <MemberItem
          key={member.user_id}
          member={member}
          isCurrentUser={member.user_id === userId}
        />
      ))}
    </div>
  </div>
);

export default RoomMemberList;