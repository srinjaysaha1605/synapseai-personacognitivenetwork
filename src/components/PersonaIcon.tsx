import React from 'react';
import {
  GiDevilMask,
  GiThirdEye,
  Gi3dGlasses,
  GiArchitectMask,
  GiMagicSwirl,
  GiCyberEye,
  GiBrain,
  GiLightningTrio,
  GiCompass,
  GiCrystalBall,
  GiShield,
  GiRobotGolem,
} from 'react-icons/gi';

export const AVAILABLE_MODE_ICONS = [
  { name: 'GiDevilMask', label: 'Mask' },
  { name: 'GiThirdEye', label: 'Eye' },
  { name: 'Gi3dGlasses', label: 'Lens' },
  { name: 'GiArchitectMask', label: 'Architect' },
  { name: 'GiMagicSwirl', label: 'Swirl' },
  { name: 'GiCyberEye', label: 'Cyber Eye' },
  { name: 'GiBrain', label: 'Brain' },
  { name: 'GiLightningTrio', label: 'Bolt' },
  { name: 'GiCompass', label: 'Compass' },
  { name: 'GiCrystalBall', label: 'Oracle' },
  { name: 'GiShield', label: 'Shield' },
  { name: 'GiRobotGolem', label: 'Bot' },
] as const;

interface PersonaIconProps {
  name: string;
  className?: string;
  size?: number;
  color?: string;
  glow?: boolean;
}

export const PersonaIcon: React.FC<PersonaIconProps> = ({
  name,
  className = '',
  size = 28,
  color,
  glow = false,
}) => {
  const style: React.CSSProperties = {
    ...(color ? { color } : {}),
    ...(glow && color
      ? { filter: `drop-shadow(0 0 18px ${color}66) drop-shadow(0 0 42px ${color}33)` }
      : {}),
  };

  const props = { className, size, style };

  switch (name) {
    case 'GiDevilMask':
      return <GiDevilMask {...props} />;
    case 'GiThirdEye':
      return <GiThirdEye {...props} />;
    case 'Gi3dGlasses':
      return <Gi3dGlasses {...props} />;
    case 'GiArchitectMask':
      return <GiArchitectMask {...props} />;
    case 'GiMagicSwirl':
      return <GiMagicSwirl {...props} />;
    case 'GiCyberEye':
      return <GiCyberEye {...props} />;
    case 'GiBrain':
      return <GiBrain {...props} />;
    case 'GiLightningTrio':
      return <GiLightningTrio {...props} />;
    case 'GiCompass':
      return <GiCompass {...props} />;
    case 'GiCrystalBall':
      return <GiCrystalBall {...props} />;
    case 'GiShield':
      return <GiShield {...props} />;
    case 'GiRobotGolem':
    default:
      return <GiRobotGolem {...props} />;
  }
};
