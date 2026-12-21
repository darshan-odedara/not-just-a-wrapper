import { useState } from 'react';
import { LabFrame, Slider, Stats } from './ui';
import { LABEL } from './_retrieval';

// The drawing spans x 70..230 and y 30..130 (plus labels), so the viewBox is cropped to that
// box and the SVG scales to the lab width, capped at 320px tall.
const VIEW = '52 14 200 132';

export default function VectorLab() {
  const [angle, setAngle] = useState(50);
  const [rotate, setRotate] = useState(25);
  const radial = (angle * Math.PI) / 180,
    view = (rotate * Math.PI) / 180;
  const projected = (x: number, y: number, z: number) => [
    150 + 80 * (x * Math.cos(view) + z * Math.sin(view)),
    110 - 80 * y + 20 * (-x * Math.sin(view) + z * Math.cos(view)),
  ];
  const origin = projected(0, 0, 0),
    a = projected(1, 0, 0),
    b = projected(Math.cos(radial), 0, Math.sin(radial));
  return (
    <LabFrame
      id="vector"
      title="3D unit vectors"
      label={LABEL}
      intro="Projection changes with view yaw; the actual 3D angle and similarity do not."
    >
      <Slider label="Angle" value={angle} min={0} max={180} display={angle + '°'} onChange={setAngle} />
      <Slider
        label="View yaw"
        value={rotate}
        min={0}
        max={360}
        display={rotate + '°'}
        onChange={setRotate}
      />
      <svg
        viewBox={VIEW}
        className="block w-full h-auto max-h-80 mx-auto"
        role="img"
        aria-label={'Projected 3D unit vectors separated by ' + angle + ' degrees'}
      >
        {[
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ].map(([x, y, z], i) => {
          const point = projected(x, y, z);
          return (
            <g key={i}>
              <line
                x1={origin[0]}
                y1={origin[1]}
                x2={point[0]}
                y2={point[1]}
                stroke="var(--color-rule)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              <text x={point[0] + 4} y={point[1] + 3} fontSize="9" fill="var(--color-muted)">
                {['x', 'y', 'z'][i]}
              </text>
            </g>
          );
        })}
        <line
          x1={origin[0]}
          y1={origin[1]}
          x2={a[0]}
          y2={a[1]}
          stroke="var(--color-accent-text)"
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1={origin[0]}
          y1={origin[1]}
          x2={b[0]}
          y2={b[1]}
          stroke="var(--color-signal-deep)"
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
        />
        <circle cx={a[0]} cy={a[1]} r="3" fill="var(--color-accent-text)" />
        <circle cx={b[0]} cy={b[1]} r="3" fill="var(--color-signal-deep)" />
      </svg>
      <Stats
        items={[
          ['Cosine', Math.cos(radial).toFixed(3)],
          ['Distance', Math.sqrt(2 - 2 * Math.cos(radial)).toFixed(3)],
        ]}
      />
    </LabFrame>
  );
}
