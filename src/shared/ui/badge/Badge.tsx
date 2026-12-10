type BadgeVariant = "light" | "solid";
type BadgeSize = "sm" | "md";
type BadgeColor =
  | "primary"
  | "success"
  | "error"
  | "warning"
  | "info"
  | "light"
  | "dark";

interface BadgeProps {
  variant?: BadgeVariant; // Light or solid variant
  size?: BadgeSize; // Badge size
  color?: BadgeColor; // Badge color
  startIcon?: React.ReactNode; // Icon at the start
  endIcon?: React.ReactNode; // Icon at the end
  children: React.ReactNode; // Badge content
}

const Badge: React.FC<BadgeProps> = ({
  variant = "light",
  color = "primary",
  size = "md",
  startIcon,
  endIcon,
  children,
}) => {
  const baseStyles =
    "inline-flex items-center px-2.5 py-0.5 justify-center gap-1 rounded-full font-medium";

  const sizeStyles = {
    sm: "text-xs",
    md: "text-sm",
  };

  const variants = {
    light: {
      primary: "bg-info-surface text-info-ink",
      success: "bg-success-surface text-success-ink",
      error: "bg-danger-surface text-danger-ink",
      warning: "bg-warning-surface text-warning-ink",
      info: "bg-info-surface text-info-ink",
      light: "bg-surface-muted text-ink-secondary dark:bg-white/5 dark:text-slate-200",
      dark: "bg-emphasis text-on-emphasis",
    },
    solid: {
      primary: "bg-blue-700 text-white",
      success: "bg-emerald-700 text-white",
      error: "bg-rose-700 text-white",
      warning: "bg-amber-300 text-slate-950",
      info: "bg-sky-700 text-white",
      light: "bg-surface-hover text-ink",
      dark: "bg-emphasis text-on-emphasis",
    },
  };

  // Get styles based on size and color variant
  const sizeClass = sizeStyles[size];
  const colorStyles = variants[variant][color];

  return (
    <span className={`${baseStyles} ${sizeClass} ${colorStyles}`}>
      {startIcon && <span className="mr-1">{startIcon}</span>}
      {children}
      {endIcon && <span className="ml-1">{endIcon}</span>}
    </span>
  );
};

export default Badge;
