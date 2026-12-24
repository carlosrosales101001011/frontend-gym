import type { ButtonHTMLAttributes, MouseEvent, ReactElement } from "react";
import { Button } from "react-bootstrap";
import type { ButtonVariant } from "react-bootstrap/esm/types";

interface AppButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: React.Ref<HTMLButtonElement>,
  className?: string,
  label?: string | ReactElement;
  variant?: ButtonVariant;
  icon?: React.ReactNode;
  iconPosition?: "left" | "right";
  id?: string;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
}

export const ButtonCR: React.FC<AppButtonProps> = ({
  label,
  icon,
  iconPosition = "left",
  className,
  onClick,
  variant,
  id,
  ref,
  type='button',
  disabled,
  style,
  // El resto (title, form, aria-*, onMouseEnter, etc.) va directo al botón
  ...props
}) => {
  // Variante link: color primario por defecto (salvo que className traiga su color, ej. text-reset) y sin subrayado
  const conColorPropio = /\btext-(reset|primary|secondary|success|danger|warning|info|light|dark|body|muted|white|black)\b/.test(className ?? '')
  const claseLink = variant === 'link' ? `text-decoration-none ${conColorPropio ? '' : 'text-primary'}` : ''

  return (
    <Button
      {...props}
      ref={ref}
      type={type}
      id={id}
      variant={variant}
      disabled={disabled}
      className={`${className ?? ''} ${claseLink} m-1 d-inline-flex align-items-center justify-content-center gap-2`}
      // En link, el texto toma el color del botón (la regla global * { color: var(--cr-color) } lo pintaba oscuro)
      style={{padding: '4px 8px', ...(variant === 'link' ? { '--cr-color': 'currentColor' } as React.CSSProperties : {}), ...style}}
      onClick={onClick}
    >
      {icon && iconPosition === "left" && icon}
      {/* Sin label no se dibuja: el div vacío + el gap descentraban los botones de solo ícono */}
      {label != null && label !== '' && (
        <div className="" style={{fontSize: '13px'}}>
          {label}
        </div>
      )}
      {icon && iconPosition === "right" && icon}
    </Button>
  );
};
