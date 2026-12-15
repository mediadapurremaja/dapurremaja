import { useId } from "react";

interface DrLogoProps {
  size?: number;
  className?: string;
}

const DR_MAIN_PATH =
  "M245.42,204.34 L229.12,204.39 L221.63,204.38 L216.34,204.38 L212.82,204.27 C205.04,203.57 201.89,196.08 198.04,190.42 L176.15,157.04 L150.64,156.83 L150.93,155.62 C154.42,146.42 156.16,136.72 157.74,127.06 L159.00,126.87 L186.76,126.89 C192.31,126.86 197.98,125.27 202.21,121.56 C205.80,118.47 208.23,114.27 209.06,109.61 C209.60,106.27 209.66,102.85 208.90,99.54 C208.39,97.41 207.54,95.37 206.45,93.47 C197.64,78.52 177.53,84.85 163.32,83.49 L155.39,83.49 C154.87,83.64 155.05,84.24 154.79,84.58 C146.18,108.52 149.01,135.16 137.90,158.37 C136.87,160.78 135.69,163.14 134.33,165.37 C132.47,168.68 130.31,171.85 127.99,174.84 C124.46,179.33 120.46,183.50 115.97,187.04 C110.69,191.40 104.75,195.00 98.47,197.70 C90.19,201.38 81.25,203.40 72.24,204.17 C56.54,204.59 40.81,204.28 25.10,204.36 L22.46,204.21 C16.34,203.30 11.15,198.24 10.20,192.11 L10.02,189.92 L10.01,66.10 L10.26,63.48 C11.24,57.52 16.52,52.71 22.44,51.81 L25.08,51.65 C40.64,51.75 56.22,51.44 71.78,51.86 C87.98,52.97 103.89,58.98 116.20,69.71 C116.42,70.18 115.96,70.52 115.82,70.91 C110.32,81.51 107.75,93.17 105.93,104.88 L105.61,106.14 C103.52,103.21 101.75,99.99 99.19,97.37 C97.38,95.25 95.18,93.49 92.93,91.86 C91.04,90.47 89.06,89.23 86.94,88.22 C81.57,85.55 75.61,84.13 69.67,83.57 L44.12,83.46 L42.87,83.64 L42.85,171.32 C42.92,171.72 42.69,172.23 43.10,172.52 L69.09,172.48 C74.66,172.33 80.11,170.82 85.22,168.66 C135.40,146.43 95.96,60.85 159.43,51.78 L184.10,51.64 C197.86,51.39 211.94,54.18 223.14,62.60 C236.45,72.37 243.00,89.12 242.67,105.31 C242.48,122.61 233.73,139.39 218.73,148.38 C216.79,149.69 214.69,150.74 212.56,151.71 L211.52,152.40 L245.41,203.19 C245.58,203.53 246.05,203.84 245.86,204.28 L245.42,204.34 Z";

const DR_R_REGION_PATH =
  "M188.24,49.27 C174.85,57.06 154.50,68.44 156.17,86.71 L150.17,256.00 L256.00,256.00 L256.00,0.00 Z";

const DR_FOLD_PATH =
  "M188.24,49.27 C174.85,57.06 154.50,68.44 156.17,86.71 L164.07,86.71 C166.80,69.51 182.92,58.10 196.48,49.27 Z";

export function DrLogo({ size = 40, className = "" }: DrLogoProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `dr-clip-${uid}`;
  const gradDId = `dr-grad-d-${uid}`;
  const gradRId = `dr-grad-r-${uid}`;
  const gradFoldId = `dr-grad-fold-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="Logo Dapur Remaja"
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      className={`shrink-0 select-none dark:drop-shadow-[0_1px_8px_rgba(255,148,24,0.22)] ${className}`}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={DR_MAIN_PATH} />
        </clipPath>
        <linearGradient
          id={gradDId}
          x1="19.4"
          y1="146.3"
          x2="170.5"
          y2="60.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF5A36" />
          <stop offset="48%" stopColor="#FF6F2C" />
          <stop offset="82%" stopColor="#FF951A" />
          <stop offset="100%" stopColor="#FFB008" />
        </linearGradient>
        <linearGradient
          id={gradRId}
          x1="161.0"
          y1="59.2"
          x2="231.8"
          y2="201.3"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF7828" />
          <stop offset="48%" stopColor="#FF9715" />
          <stop offset="100%" stopColor="#FFB600" />
        </linearGradient>
        <linearGradient
          id={gradFoldId}
          x1="156.3"
          y1="76.0"
          x2="184.6"
          y2="60.8"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#EA562D" />
          <stop offset="100%" stopColor="#F2632F" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="0" y="0" width="256" height="256" fill={`url(#${gradDId})`} />
        <path d={DR_R_REGION_PATH} fill={`url(#${gradRId})`} />
        <path d={DR_FOLD_PATH} fill={`url(#${gradFoldId})`} />
      </g>
    </svg>
  );
}
