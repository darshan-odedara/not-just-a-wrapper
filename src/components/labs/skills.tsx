import { useState } from 'react';
import { CONTEXT_LABEL } from './_context';
import { LabFrame, Slider, Stats } from './ui';

// 100 skills x 40 metadata tokens are always loaded; detail is loaded only for activated skills.
export default function SkillsLab() {
  const [skillCount, setSkillCount] = useState(3);
  const disclosed = 4000 + 1500 * skillCount;
  return (
    <LabFrame
      id="skills"
      title="Skill disclosure budget"
      label={CONTEXT_LABEL}
      intro="100 skills, 40 metadata tokens each, 1,500 tokens of detailed instructions per activated skill."
    >
      <Slider label="Activated skills" value={skillCount} min={0} max={100} onChange={setSkillCount} />
      <Stats
        items={[
          ['With disclosure', disclosed + ' tokens'],
          ['With all detail', '154000 tokens'],
        ]}
      />
      <div className="progress-track mt-3">
        <span style={{ width: disclosed / 1540 + '%' }} />
      </div>
    </LabFrame>
  );
}
