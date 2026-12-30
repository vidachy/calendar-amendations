import React from 'react';
import { CalendarSymbolId } from './types';

interface IconProps {
  className?: string;
  size?: number;
  'aria-hidden'?: boolean;
}

const baseProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className,
  'aria-hidden': true as const,
});

export const IconBrandMark: React.FC<IconProps> = ({ size = 22, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3" />
    <path d="M8 3.5V6.5M16 3.5V6.5M3.5 10H20.5" />
    <circle cx="9" cy="14.5" r="1.25" fill="currentColor" stroke="none" />
    <path d="M13 14.5H16.5" />
  </svg>
);

export const IconHome: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4 10.5L12 4L20 10.5V19.5C20 20.05 19.55 20.5 19 20.5H5C4.45 20.5 4 20.05 4 19.5V10.5Z" />
    <path d="M9.5 20.5V14H14.5V20.5" />
  </svg>
);

export const IconLeaf: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 19C5 10.5 10.5 5 19 5C19 13.5 13.5 19 5 19Z" />
    <path d="M5 19L13.5 10.5" />
  </svg>
);

export const IconLock: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="5" y="10.5" width="14" height="9.5" rx="2.5" />
    <path d="M8.5 10.5V7.5C8.5 5.57 10.07 4 12 4C13.93 4 15.5 5.57 15.5 7.5V10.5" />
    <path d="M12 14.5V16.5" />
  </svg>
);

export const IconPeople: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="9" cy="8.5" r="3" />
    <path d="M3.5 18.5C3.5 15.7 5.96 13.5 9 13.5C12.04 13.5 14.5 15.7 14.5 18.5" />
    <circle cx="16.8" cy="9.5" r="2.3" />
    <path d="M16.5 13.8C18.8 14.1 20.5 15.9 20.5 18.2" />
  </svg>
);

export const IconStar: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3.8L14.6 9.1L20.4 9.95L16.2 14L17.2 19.8L12 17.05L6.8 19.8L7.8 14L3.6 9.95L9.4 9.1L12 3.8Z" />
  </svg>
);

export const IconSun: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3V5.2M12 18.8V21M3 12H5.2M18.8 12H21M5.6 5.6L7.2 7.2M16.8 16.8L18.4 18.4M18.4 5.6L16.8 7.2M7.2 16.8L5.6 18.4" />
  </svg>
);

export const CalendarSymbol: React.FC<{ symbol: CalendarSymbolId; size?: number; className?: string }> = ({
  symbol,
  size = 16,
  className,
}) => {
  switch (symbol) {
    case 'home':
      return <IconHome size={size} className={className} />;
    case 'leaf':
      return <IconLeaf size={size} className={className} />;
    case 'lock':
      return <IconLock size={size} className={className} />;
    case 'people':
      return <IconPeople size={size} className={className} />;
    case 'star':
      return <IconStar size={size} className={className} />;
    case 'sun':
      return <IconSun size={size} className={className} />;
  }
};

export const IconBell: React.FC<IconProps> = ({ size = 19, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6.5 10C6.5 6.96 8.96 4.5 12 4.5C15.04 4.5 17.5 6.96 17.5 10V14.5L19.5 17H4.5L6.5 14.5V10Z" />
    <path d="M10 19.5C10.5 20.3 11.2 20.7 12 20.7C12.8 20.7 13.5 20.3 14 19.5" />
  </svg>
);

export const IconPlus: React.FC<IconProps> = ({ size = 19, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 5V19M5 12H19" />
  </svg>
);

export const IconChevronStart: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, `rtl:rotate-180 ${className ?? ''}`)}>
    <path d="M14.5 6L8.5 12L14.5 18" />
  </svg>
);

export const IconChevronEnd: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, `rtl:rotate-180 ${className ?? ''}`)}>
    <path d="M9.5 6L15.5 12L9.5 18" />
  </svg>
);

export const IconClose: React.FC<IconProps> = ({ size = 19, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M6 6L18 18M18 6L6 18" />
  </svg>
);

export const IconCheck: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 12.5L9.5 17L19 7" />
  </svg>
);

export const IconAlert: React.FC<IconProps> = ({ size = 17, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 4L20.5 19H3.5L12 4Z" />
    <path d="M12 9.5V13.5M12 16.3H12.01" />
  </svg>
);

export const IconClock: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12L15 14" />
  </svg>
);

export const IconMapPin: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 20.5C12 20.5 18 15 18 10.2C18 6.78 15.31 4 12 4C8.69 4 6 6.78 6 10.2C6 15 12 20.5 12 20.5Z" />
    <circle cx="12" cy="10" r="2.2" />
  </svg>
);

export const IconLink: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M10 14L14 10" />
    <path d="M7.5 16.5L6.5 17.5C5.1 18.9 2.9 18.9 1.5 17.5" transform="translate(2 -1)" />
    <path d="M8.5 11.5L6 14C4.9 15.1 4.9 16.9 6 18C7.1 19.1 8.9 19.1 10 18L12.5 15.5" />
    <path d="M15.5 12.5L18 10C19.1 8.9 19.1 7.1 18 6C16.9 4.9 15.1 4.9 14 6L11.5 8.5" />
  </svg>
);

export const IconReset: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M4.5 12A7.5 7.5 0 1 0 7 6.4L4.5 8.8" />
    <path d="M4.5 4.8V8.8H8.5" />
  </svg>
);

export const IconSettings: React.FC<IconProps> = ({ size = 17, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M12 4.5V6.5M12 17.5V19.5M4.5 12H6.5M17.5 12H19.5M6.7 6.7L8.1 8.1M15.9 15.9L17.3 17.3M17.3 6.7L15.9 8.1M8.1 15.9L6.7 17.3" />
  </svg>
);

export const IconGlobe: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.8 12H20.2M12 3.5C14.2 6 15.4 8.9 15.4 12C15.4 15.1 14.2 18 12 20.5C9.8 18 8.6 15.1 8.6 12C8.6 8.9 9.8 6 12 3.5Z" />
  </svg>
);

export const IconCar: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 13L7 7.5H17L19 13" />
    <rect x="3.5" y="13" width="17" height="5" rx="1.8" />
    <path d="M6.5 18V19.5M17.5 18V19.5" />
    <circle cx="7.5" cy="15.5" r="0.9" fill="currentColor" stroke="none" />
    <circle cx="16.5" cy="15.5" r="0.9" fill="currentColor" stroke="none" />
  </svg>
);

export const IconBasket: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 10.5H19L17.5 19H6.5L5 10.5Z" />
    <path d="M8.5 10.5L11 6M15.5 10.5L13 6" />
  </svg>
);

export const IconBan: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M6.2 17.8L17.8 6.2" />
  </svg>
);

export const IconShield: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M12 3.8L18.5 6.4V11.6C18.5 15.6 15.7 18.9 12 20.3C8.3 18.9 5.5 15.6 5.5 11.6V6.4L12 3.8Z" />
    <path d="M9.5 12L11.2 13.7L14.8 10" />
  </svg>
);

export const IconKey: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="8.5" cy="12" r="3.5" />
    <path d="M12 12H20M17.5 12V15M15 12V14" />
  </svg>
);

export const IconMinimize: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg {...baseProps(size, className)}>
    <path d="M5 12.5H19" />
  </svg>
);

export const IconRestore: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="4" y="8" width="12" height="11" rx="2" />
    <path d="M8 8V6.5C8 5.4 8.9 4.5 10 4.5H18C19.1 4.5 20 5.4 20 6.5V14.5C20 15.6 19.1 16.5 18 16.5H16" />
  </svg>
);

export const IconStarFilled: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg
    {...baseProps(size, className)}
    fill="currentColor"
  >
    <path d="M12 3.8L14.6 9.1L20.4 9.95L16.2 14L17.2 19.8L12 17.05L6.8 19.8L7.8 14L3.6 9.95L9.4 9.1L12 3.8Z" />
  </svg>
);

export const IconCalendarClock: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3.5" y="5" width="14" height="14" rx="2.5" />
    <path d="M7.5 3.5V6.5M13.5 3.5V6.5M3.5 9.5H17.5" />
    <circle cx="17" cy="17" r="4.5" fill="var(--mc-surface)" />
    <path d="M17 15V17L18.4 17.9" />
  </svg>
);

export const IconCrosshair: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg {...baseProps(size, className)}>
    <circle cx="12" cy="12" r="6.5" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21" />
  </svg>
);

export const IconVideo: React.FC<IconProps> = ({ size = 15, className }) => (
  <svg {...baseProps(size, className)}>
    <rect x="3" y="6.5" width="12.5" height="11" rx="2" />
    <path d="M15.5 10.2L20.5 7.5V16.5L15.5 13.8V10.2Z" />
  </svg>
);

