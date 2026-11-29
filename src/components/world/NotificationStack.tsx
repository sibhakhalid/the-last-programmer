import type { GameNotification } from '../../types/game';

interface NotificationStackProps {
  notifications: GameNotification[];
}

export function NotificationStack({ notifications }: NotificationStackProps) {
  if (notifications.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-16 z-30 flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4 sm:top-20"
    >
      {notifications.map((note) => {
        const borderAccent =
          note.tone === 'accent'
            ? 'border-[#D95D24]'
            : note.tone === 'warning'
              ? 'border-[#C94C4C]'
              : 'border-[#333B48]';

        return (
          <div
            key={note.id}
            className={`border ${borderAccent} bg-[#0A0C10]/94 px-3.5 py-2.5 shadow-lg`}
          >
            <p className="font-display text-xs font-semibold tracking-wider text-[#F4F6F9]">
              {note.title}
            </p>
            {note.detail && <p className="mt-0.5 text-[11px] text-[#9CA5B4]">{note.detail}</p>}
          </div>
        );
      })}
    </div>
  );
}
