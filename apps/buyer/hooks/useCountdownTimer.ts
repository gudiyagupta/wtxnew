import { useState, useEffect } from 'react';

export const useCountdownTimer = (endTime: Date, type: any) => {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft(endTime));

  useEffect(() => {
    if (type === 'AUCTION') {
      const interval = setInterval(() => {
        const remaining = calculateTimeLeft(endTime);
        setTimeLeft(remaining);

        // Stop the interval if time has expired
        if (
          remaining.hours <= 0 &&
          remaining.minutes <= 0 &&
          remaining.seconds <= 0
        ) {
          clearInterval(interval);
        }
      }, 1000);

      return () => clearInterval(interval); // Cleanup on unmount
    }
  }, [endTime]);

  return timeLeft;
};

const calculateTimeLeft = (endTime: Date) => {
  const now = new Date().getTime();
  const difference = endTime?.getTime() - now;

  return {
    hours: Math.max(0, Math.floor((difference / (1000 * 60 * 60)) % 24)),
    minutes: Math.max(0, Math.floor((difference / (1000 * 60)) % 60)),
    seconds: Math.max(0, Math.floor((difference / 1000) % 60)),
  };
};
