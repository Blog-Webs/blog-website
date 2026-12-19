import { motion } from 'motion/react';
import { spring } from '../../config/motion';

export function Card({
  children,
  className = '',
  interactive = false,
  tintColor,
  style,
  onClick,
  as = 'div',
  ...props
}) {
  const Component = interactive ? motion[as] || motion.div : as;

  const tintStyle = tintColor
    ? {
        background: `linear-gradient(145deg, color-mix(in srgb, ${tintColor} 12%, var(--bg-elevated)) 0%, var(--bg-elevated) 72%)`,
      }
    : undefined;

  return (
    <Component
      onClick={onClick}
      className={`ms-card ${interactive ? 'ms-card-interactive cursor-pointer' : ''} ${className}`}
      style={{ ...tintStyle, ...style }}
      {...(interactive ? { whileTap: { scale: 0.98 }, transition: spring.snappy } : {})}
      {...props}
    >
      {children}
    </Component>
  );
}

export default Card;
