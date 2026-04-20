import { useState, useEffect, useRef } from 'react';
import { formatDuration } from '../../utils/date-utils.js';
import './Timer.css';

const CIRCLE_RADIUS = 90;
const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * CIRCLE_RADIUS;

const Timer = ({ targetSeconds = 1500, onStart, onPause, onComplete, onCancel }) => {
  const [secondsLeft, setSecondsLeft] = useState(targetSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  const progress = secondsLeft / targetSeconds;
  const strokeDashoffset = CIRCLE_CIRCUMFERENCE * (1 - progress);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current);
            setIsRunning(false);
            onComplete?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  const handleStart = () => {
    setIsRunning(true);
    onStart?.();
  };

  const handlePause = () => {
    setIsRunning(false);
    onPause?.();
  };

  const handleCancel = () => {
    clearInterval(intervalRef.current);
    setIsRunning(false);
    setSecondsLeft(targetSeconds);
    onCancel?.();
  };

  return (
    <div className="timer">
      <div className="timer__ring-wrapper">
        <svg className="timer__ring" viewBox="0 0 200 200">
          <circle
            className="timer__ring-track"
            cx="100" cy="100"
            r={CIRCLE_RADIUS}
            fill="none"
            strokeWidth="8"
          />
          <circle
            className="timer__ring-progress"
            cx="100" cy="100"
            r={CIRCLE_RADIUS}
            fill="none"
            strokeWidth="8"
            strokeDasharray={CIRCLE_CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            transform="rotate(-90 100 100)"
          />
        </svg>
        <span className="timer__display">{formatDuration(secondsLeft)}</span>
      </div>

      <div className="timer__controls">
        <button className="timer__btn timer__btn--cancel" onClick={handleCancel}>
          Quit
        </button>
        {isRunning ? (
          <button className="timer__btn timer__btn--pause" onClick={handlePause}>
            Pause
          </button>
        ) : (
          <button className="timer__btn timer__btn--start" onClick={handleStart}>
            Start
          </button>
        )}
      </div>
    </div>
  );
};

export default Timer;