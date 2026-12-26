import { useEffect, useState } from 'react';

/** True when the visitor's locale writes the month before the day. */
const isMonthFirst = () => {
  const parts = new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  }).formatToParts(new Date());
  return parts.find((part) => part.type !== 'literal')?.type === 'month';
};

interface ClockProps {
  entering: boolean;
}

const Clock = ({ entering }: ClockProps) => {
  const [now, setNow] = useState(() => new Date());
  const [monthFirst] = useState(isMonthFirst);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const day = now.getDate();
  const month = now.getMonth() + 1;
  const date = monthFirst ? [month, day] : [day, month];

  return (
    <div
      className={`min-h-screen flex flex-col items-center justify-center text-foreground font-mono uppercase tracking-wider gap-2 transition-all duration-500 ease-out ${entering ? 'translate-y-8 opacity-0' : 'translate-y-0 opacity-100'}`}
    >
      <div className="text-base">{[...date, now.getFullYear()].join(' ')}</div>
      <div className="text-base">{[now.getHours(), now.getMinutes(), now.getSeconds()].join(' ')}</div>
    </div>
  );
};

export default Clock;
