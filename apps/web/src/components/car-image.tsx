import Image, { type ImageProps } from 'next/image';
import { useId } from 'react';
import { carLights } from '@/lib/car-lights';

/** صور الخادم المحلي لا يصل إليها مُحسّن Next — تُعرض كما هي */
function isLocalUpload(src: string) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(src);
}

type CarImageProps = Omit<ImageProps, 'src'> & { src: string; contain?: boolean };

/** Keep the photo and the light layer in the same cropping and zoom context. */
export function CarImage({ src, className = '', contain, fill, unoptimized, ...rest }: CarImageProps) {
  const props = { ...rest, unoptimized: unoptimized ?? isLocalUpload(src) };
  const id = useId();
  const placement = carLights(src);
  if (!placement) {
    return <Image {...props} src={src} fill={fill} className={className} alt={props.alt} />;
  }

  const [height, ...lamps] = placement;
  return (
    <span className={`lit-car ${fill ? 'absolute inset-0' : 'relative block'} ${className}`}>
      <Image {...props} src={src} alt={props.alt} fill={fill}
        className={`h-full w-full ${contain ? 'object-contain' : 'object-cover'}`} />
      <svg className="car-beams" aria-hidden="true" viewBox={`0 0 400 ${height}`}
        preserveAspectRatio={contain ? 'xMidYMid meet' : 'xMidYMid slice'}>
        <defs>
          <radialGradient id={id}>
            <stop stopColor="white" />
            <stop offset=".13" stopColor="white" stopOpacity=".98" />
            <stop offset=".25" stopColor="#d3f3ff" stopOpacity=".85" />
            <stop offset=".5" stopColor="#91d8ff" stopOpacity=".32" />
            <stop offset="1" stopColor="#7bcaff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id + '-rear'}>
            <stop stopColor="#ffe4ce" />
            <stop offset=".23" stopColor="#ff4131" />
            <stop offset="1" stopColor="#ff0010" stopOpacity="0" />
          </radialGradient>
        </defs>
        {lamps.map(([x, y, r, rear]) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${r})`}
            fill={`url(#${id}${rear ? '-rear' : ''})`}>
            <circle r="3.8" opacity=".56" />
            <ellipse rx="2.25" ry="1.35" />
            <ellipse rx="6" ry=".13" opacity=".62" />
          </g>
        ))}
      </svg>
    </span>
  );
}
