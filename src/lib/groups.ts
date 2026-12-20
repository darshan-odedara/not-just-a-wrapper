// Module groups decide the colourway (see .g-* blocks in styles/tokens.css).
export type GroupId = 'models' | 'knowledge' | 'agents' | 'runtime' | 'assure' | 'capstone';

export const groups: { id: GroupId; name: string; modules: string[] }[] = [
  { id: 'models', name: 'Model interaction', modules: ['M01', 'M02', 'M03'] },
  { id: 'knowledge', name: 'Knowledge', modules: ['M04', 'M05'] },
  { id: 'agents', name: 'Tools and agents', modules: ['M06', 'M07', 'M08'] },
  { id: 'runtime', name: 'Runtime and infrastructure', modules: ['M09', 'M10', 'M11'] },
  { id: 'assure', name: 'Production assurance', modules: ['M12', 'M13', 'M14'] },
  { id: 'capstone', name: 'Capstone', modules: ['M15'] },
];

export const groupOf = (moduleId: string): GroupId =>
  groups.find((g) => g.modules.includes(moduleId.toUpperCase()))?.id ?? 'models';
