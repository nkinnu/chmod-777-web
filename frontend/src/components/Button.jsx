import {Link} from 'react-router';

/**
 * Displays a reusable button or link styled as a button.
 *
 * @param {Object} props - The component props.
 * @param {React.ReactNode} props.children - Button label or content.
 * @param {'dark' | 'light'} [props.variant='dark'] - Color variant ('dark' for light backgrounds, 'light' for dark backgrounds).
 * @param {string} [props.to] - Route path; renders a Router Link when provided.
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - Native button type.
 * @param {Function} [props.onClick] - Optional click handler for both button and link modes.
 * @param {boolean} [props.disabled=false] - Disables the native button when true.
 * @param {string} [props.className=''] - Additional Tailwind classes.
 * @returns Button component.
 */
function Button({
  children,
  variant = 'dark',
  to,
  type = 'button',
  onClick,
  disabled = false,
  className = '',
}) {
  const variantClasses = {
    dark: 'bg-dark text-background',
    light: 'bg-background text-dark',
  };

  const baseClasses =
    'inline-flex items-center justify-center rounded-md px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

  const selectedVariant = variantClasses[variant] || variantClasses.dark;
  const combinedClasses =
    `${baseClasses} ${selectedVariant} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={combinedClasses}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${combinedClasses} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {children}
    </button>
  );
}

export default Button;
