import { Link } from 'react-router-dom';
import { useVikiScramble } from '../utils/vikiScramble';

/**
 * Viki Studio raw editorial monospace link/button:
 * - Zero box/border, 1px left-to-right hairline underline draw
 * - Fixed-width monospace character scramble on hover/focus (zero layout shift)
 * - Triggers the global 11x11px square mix-blend-mode: difference cursor via `.viki-raw-link`
 */
export default function VikiLink({
  label,
  srLabel,
  to,
  href,
  onClick,
  dark = false,
  className = '',
  target,
  rel,
  type = 'button',
  ...rest
}) {
  const { display, trigger, style } = useVikiScramble(label);
  const classes = `viki-raw-link ${dark ? 'viki-raw-link--dark' : ''} ${className}`.trim();

  const inner = (
    <>
      <span className="sr-only">{srLabel || label}</span>
      <span style={style} aria-hidden="true">
        {display}
      </span>
    </>
  );

  if (to) {
    return (
      <Link
        to={to}
        className={classes}
        data-cta-cursor=""
        onMouseEnter={trigger}
        onFocus={trigger}
        onClick={onClick}
        {...rest}
      >
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        className={classes}
        data-cta-cursor=""
        onMouseEnter={trigger}
        onFocus={trigger}
        onClick={onClick}
        {...rest}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type={type}
      className={classes}
      data-cta-cursor=""
      onMouseEnter={trigger}
      onFocus={trigger}
      onClick={onClick}
      {...rest}
    >
      {inner}
    </button>
  );
}
