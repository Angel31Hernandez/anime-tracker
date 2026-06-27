import { useCountdown } from "../../hooks/useCountdown";

interface CountdownTimerProps {
  airingAt: number;
}

export function CountdownTimer({ airingAt }: CountdownTimerProps) {
  const { days, hours, minutes, seconds, isAired } = useCountdown(airingAt);

  if (isAired) {
    return <span className="text-sm font-semibold text-green-400">Al aire</span>;
  }

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);

  return (
    <span className="font-mono text-sm tabular-nums text-cyan-400">
      {parts.join(" ")}
    </span>
  );
}
