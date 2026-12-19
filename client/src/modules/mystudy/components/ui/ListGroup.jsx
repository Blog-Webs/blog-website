import { ChevronRight } from 'lucide-react';

export function ListGroup({ title, footer, children, className = '' }) {
  return (
    <div className={className}>
      {title && (
        <p
          className="text-[12px] font-semibold uppercase tracking-wider px-4 mb-2"
          style={{ color: 'var(--text-secondary)' }}
        >
          {title}
        </p>
      )}
      <div
        className="rounded-[var(--r-lg)] overflow-hidden"
        style={{ background: 'var(--bg-elevated)', boxShadow: 'var(--shadow-sm)' }}
      >
        {children}
      </div>
      {footer && (
        <p
          className="text-[12px] px-4 mt-2 leading-relaxed"
          style={{ color: 'var(--text-tertiary)' }}
        >
          {footer}
        </p>
      )}
    </div>
  );
}

export function ListRow({
  icon,
  title,
  subtitle,
  right,
  showChevron = false,
  onClick,
  isLast = false,
  className = '',
}) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left flex items-center gap-3.5 px-4 py-3 min-h-[52px] relative transition-colors ${
        onClick ? 'cursor-pointer hover:bg-[var(--fill)] active:bg-[var(--fill-strong)]' : ''
      } ${className}`}
    >
      {icon && <div className="shrink-0">{icon}</div>}
      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-medium truncate" style={{ color: 'var(--text)' }}>
          {title}
        </div>
        {subtitle && (
          <div className="text-[13px] truncate" style={{ color: 'var(--text-secondary)' }}>
            {subtitle}
          </div>
        )}
      </div>
      {right && <div className="shrink-0 flex items-center gap-2">{right}</div>}
      {showChevron && <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />}
      {!isLast && (
        <span
          aria-hidden="true"
          className="absolute bottom-0 right-0 h-px"
          style={{
            left: icon ? 58 : 16,
            background: 'var(--separator)',
          }}
        />
      )}
    </Wrapper>
  );
}
