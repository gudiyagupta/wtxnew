import { useState, useEffect } from 'react';

export const useCountdownTimer = (
  endTime: string | undefined,
  startTime: string | undefined,
  type: string | undefined
) => {
  const [timeLeft, setTimeLeft] = useState(
    calculateTimeLeft(endTime, startTime)
  );

  useEffect(() => {
    if (type === 'AUCTION') {
      const interval = setInterval(() => {
        const remaining = calculateTimeLeft(endTime, startTime);
        setTimeLeft(remaining);

        // Stop the interval if time has expired
        if (
          remaining.days <= 0 &&
          remaining.hours <= 0 &&
          remaining.minutes <= 0 &&
          remaining.seconds <= 0
        ) {
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [endTime, startTime, type]);

  return timeLeft;
};

const calculateTimeLeft = (endTime: string | undefined, startTime: string | undefined) => {
  const now = new Date();
  const start = new Date(startTime ?? now);
  const end = new Date(endTime ?? now);

  const difference = end.getTime() - now.getTime();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};