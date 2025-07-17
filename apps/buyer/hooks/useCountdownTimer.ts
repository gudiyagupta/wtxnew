import { useState, useEffect } from 'react';

export const useCountdownTimer = (
  endTime: string,
  startTime: string,
  type: string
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

const calculateTimeLeft = (endTime: string, startTime: string) => {
  const now = new Date();
  const start = new Date(startTime);
  const end = new Date(endTime);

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
