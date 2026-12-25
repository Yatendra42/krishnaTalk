import type { SVGProps } from 'react';
import type { PathId } from '@/services/gitaContent';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

/** Same grid and stroke as the lucide icons used across the site. */
const Icon = ({ size = 24, children, ...props }: IconProps) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    {children}
  </svg>
);

/** Clay lamp: filled when lit, outline when not. */
export const Diya = ({ lit = true, ...props }: IconProps & { lit?: boolean }) => (
  <Icon {...props}>
    {lit && <path d="M12 2.5c2 2.300 2.900 3.900 2.900 5.400a2.900 2.900 0 0 1-5.800 0c0-1.500.9-3.100 2.900-5.400Z" fill="currentColor" stroke="none" />}
    <path d="M3 13.500c2.500.7 5.500 1 9 1s6.500-.3 9-1c-.8 4.200-4.200 6.500-9 6.500s-8.200-2.300-9-6.500Z" fill={lit ? 'currentColor' : 'none'} strokeWidth={lit ? 1 : 1.5} />
  </Icon>
);

/** Peacock feather, for Ask Krishna. */
export const PeacockFeather = (props: IconProps) => (
  <Icon {...props}>
    <g transform="rotate(24 12 12)">
      <path d="M12 22v-6" />
      <path d="M12 16c-4.200-1.500-6.500-4.500-6.500-7.800C5.500 4.800 8.600 2.500 12 2c3.400.5 6.500 2.800 6.500 6.200 0 3.300-2.300 6.300-6.500 7.800Z" />
      <path d="M12 12c-1.900-.9-2.800-2.200-2.800-3.700C9.200 6.900 10.400 6 12 6s2.800.9 2.800 2.300c0 1.500-.9 2.800-2.800 3.700Z" fill="currentColor" />
      <path d="M12 21c-1.800-.3-3.200-1.200-4-2.500M12 21c1.800-.3 3.200-1.200 4-2.500" />
    </g>
  </Icon>
);

const Wheel = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.600 5.600l5 5M13.400 13.400l5 5M18.400 5.600l-5 5M10.600 13.400l-5 5" />
  </Icon>
);

const Lotus = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 5c2.300 2.400 3.300 5 3.300 7.600 0 2.200-1.100 4.400-3.300 6-2.200-1.600-3.300-3.800-3.300-6C8.700 10 9.700 7.400 12 5Z" />
    <path d="M8.700 11C7.200 9.700 5.500 8.900 3.700 8.700c0 5 2.800 9.100 8.300 9.900 5.500-.8 8.300-4.900 8.300-9.900-1.800.2-3.500 1-5 2.300" />
  </Icon>
);

const Flame = (props: IconProps) => (
  <Icon {...props}>
    <path d="M12 2.500c4 4.300 6.200 7.500 6.200 11.300a6.200 6.200 0 0 1-12.400 0C5.800 10 8 6.800 12 2.500Z" />
    <path d="M12 12.500c1.500 1.700 2.200 2.700 2.200 4a2.200 2.200 0 0 1-4.400 0c0-1.300.7-2.300 2.200-4Z" />
  </Icon>
);

const Ripple = (props: IconProps) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  </Icon>
);

export const PathIcon = ({ path, ...props }: IconProps & { path: PathId }) => {
  const Shape = { karma: Wheel, bhakti: Lotus, jnana: Flame, dhyana: Ripple }[path];
  return <Shape {...props} />;
};
