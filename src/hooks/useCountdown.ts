import { useState, useEffect } from "react";

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isAired: boolean;
}

export function useCountdown(airingAt: number): Countdown {
  const [remaining, setRemaining] = useState(
    () => airingAt - Math.floor(Date.now() / 1000),
  );

  useEffect(() => {
    setRemaining(airingAt - Math.floor(Date.now() / 1000));

    const id = setInterval(() => {
      setRemaining(airingAt - Math.floor(Date.now() / 1000));
    }, 1000);

    return () => clearInterval(id);
  }, [airingAt]);

  if (remaining <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isAired: true };
  }

  return {
    days: Math.floor(remaining / 86400),
    hours: Math.floor((remaining % 86400) / 3600),
    minutes: Math.floor((remaining % 3600) / 60),
    seconds: remaining % 60,
    isAired: false,
  };
}
