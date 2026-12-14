// One stroke set: 24px grid, 2.4px round stroke. Only the heart fills (when `filled`).
const paths = {
  search: <><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5 21 21" /></>,
  dice: <><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="8.5" cy="8.5" r="1.2" /><circle cx="15.5" cy="15.5" r="1.2" /><circle cx="12" cy="12" r="1.2" /></>,
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z" />,
  back: <path d="M14.5 6.5 9 12l5.5 5.5" />,
  restart: <><path d="M4.5 12a7.5 7.5 0 1 0 2.3-5.4" /><path d="M4.5 4.5v4.2h4.2" /></>,
  volume: <><path d="M4 9.5h3l4.5-3.5v12L7 14.5H4z" /><path d="M15.5 9a4 4 0 0 1 0 6" /></>,
  mute: <><path d="M4 9.5h3l4.5-3.5v12L7 14.5H4z" /><path d="m16 9.5 4.5 5m0-5-4.5 5" /></>,
  fullscreen: <path d="M4 9V4.5h4.5m7 0H20V9m0 6v4.5h-4.5m-7 0H4V15" />,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4M12 16.8v.2" /></>,
  up: <path d="M12 19V6m-6 5.5 6-6 6 6" />,
  down: <path d="M12 5v13m-6-5.5 6 6 6-6" />,
  left: <path d="M19 12H6m5.5-5.5-6 5.5 6 5.5" />,
  right: <path d="M5 12h13m-5.5-5.5 6 5.5-6 5.5" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  gear: <><circle cx="12" cy="12" r="3" /><path d="M12 3v2.5m0 13V21m9-9h-2.5m-13 0H3m15.4-6.4-1.8 1.8M7.4 16.6l-1.8 1.8m12.8 0-1.8-1.8M7.4 7.4 5.6 5.6" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

export type IconName = keyof typeof paths;

export default function Icon({ name, size = 24, filled = false }: { name: IconName; size?: number; filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      style={{ flex: 'none' }}
    >
      {paths[name]}
    </svg>
  );
}
