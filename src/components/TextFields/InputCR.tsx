import React, { useId, useLayoutEffect, useRef } from "react";
import type { HTMLInputTypeAttribute, InputHTMLAttributes, ReactNode } from 'react'
// import classNames from "classnames";

type typeInput='normal-select'| 'multi-select' | 'normal' | 'number' | 'date'| 'datetime' | 'time' | 'password' | 'text-area'

/** Ícono dentro del campo (ej. <IconCR name="search" />) */
export type IconoInputCR = {
    icon: ReactNode;
    /** Lado del campo (por defecto 'left') */
    position?: 'left' | 'right';
    /** true = fondo gris; '#...' = ese color; sin valor = sin fondo */
    background?: boolean | string;
}

/** Partes del texto de un text-area que se pintan de otro color (ej. variables [@propiedad]) */
export type ResaltadoInputCR = {
    patron: RegExp;
    color: string;
}

type FondoResaltadoProps = {
    textarea: React.RefObject<HTMLTextAreaElement | null>;
    texto: string;
    resaltado: ResaltadoInputCR;
}

/**
 * Copia del texto encima del textarea (que deja sus letras transparentes) con las coincidencias pintadas.
 * Copia del textarea las medidas, el padding y la fuente, y sigue su scroll, para que cada letra caiga en el mismo lugar.
 * Solo cambia el color (no el grosor): otro grosor movería las letras y el cursor quedaría desfasado.
 */
const FondoResaltado = ({ textarea, texto, resaltado }: FondoResaltadoProps) => {
    const capa = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const area = textarea.current;
        const fondo = capa.current;
        if (!area || !fondo) return;
        const copiar = () => {
            const s = getComputedStyle(area);
            // Si el textarea muestra barra de scroll, el texto tiene menos ancho
            const barra = area.offsetWidth - area.clientWidth - parseFloat(s.borderLeftWidth) - parseFloat(s.borderRightWidth);
            Object.assign(fondo.style, {
                top: `${area.offsetTop}px`,
                left: `${area.offsetLeft}px`,
                width: `${area.offsetWidth}px`,
                height: `${area.offsetHeight}px`,
                paddingTop: s.paddingTop,
                paddingBottom: s.paddingBottom,
                paddingLeft: s.paddingLeft,
                paddingRight: `${parseFloat(s.paddingRight) + Math.max(0, barra)}px`,
                borderTopWidth: s.borderTopWidth,
                borderRightWidth: s.borderRightWidth,
                borderBottomWidth: s.borderBottomWidth,
                borderLeftWidth: s.borderLeftWidth,
                fontFamily: s.fontFamily,
                fontSize: s.fontSize,
                fontWeight: s.fontWeight,
                lineHeight: s.lineHeight,
                letterSpacing: s.letterSpacing,
                wordSpacing: s.wordSpacing,
                textIndent: s.textIndent,
            });
            fondo.scrollTop = area.scrollTop;
        };
        copiar();
        const observador = new ResizeObserver(copiar);
        observador.observe(area);
        const alScroll = () => { fondo.scrollTop = area.scrollTop; };
        area.addEventListener('scroll', alScroll);
        return () => {
            observador.disconnect();
            area.removeEventListener('scroll', alScroll);
        };
    }, [textarea]);

    // Al escribir el textarea puede hacer scroll solo: la copia lo sigue
    useLayoutEffect(() => {
        if (capa.current && textarea.current) capa.current.scrollTop = textarea.current.scrollTop;
    });

    const { patron, color } = resaltado;
    const global = new RegExp(patron.source, patron.flags.includes('g') ? patron.flags : `${patron.flags}g`);
    const partes: React.ReactNode[] = [];
    let desde = 0;
    for (const m of texto.matchAll(global)) {
        if (!m[0]) continue;
        partes.push(texto.slice(desde, m.index));
        // font: inherit: la regla global * { font-size } no debe cambiar el tamaño de la parte pintada
        partes.push(<span key={m.index} style={{ color, font: 'inherit' }}>{m[0]}</span>);
        desde = m.index + m[0].length;
    }
    partes.push(texto.slice(desde));

    return (
        <div ref={capa} aria-hidden className="position-absolute overflow-hidden"
            style={{ boxSizing: 'border-box', borderStyle: 'solid', borderColor: 'transparent', whiteSpace: 'pre-wrap', overflowWrap: 'break-word', pointerEvents: 'none' }}>
            {partes}
            {/* Un salto de línea al final no crea renglón sin algo detrás */}
            {' '}
        </div>
    );
};

/** Cada ícono ocupa un cuadro del alto del campo */
const ANCHO_ICONO = 32
/** Gris que funciona en modo claro y oscuro */
const FONDO_GRIS = 'rgba(128, 128, 128, 0.16)'
interface TextLabelProps
extends InputHTMLAttributes<HTMLInputElement>
{
label: string;
// variant?: Variant;
type?: typeInput;
inputSize?: "sm" | "md" | "lg";
helperText?: string;
borderColor?:
    | "border-danger"
    | "border-warning"
    | "border-success"
    | "border-primary";
LabelColor?: "text-danger" | "text-warning" | "text-success" | "text-primary";
required?: boolean;
startAdornment?: ReactNode;
endAdornment?: ReactNode;
className?: string;
messageErrors?:string;
classNameTextfield?: string;
/** Íconos dentro del campo, a la izquierda o derecha, con fondo opcional (ver IconoInputCR) */
iconos?: IconoInputCR[];
/** Solo text-area: pinta de un color las partes del texto que coinciden con el patrón (ver ResaltadoInputCR) */
resaltar?: ResaltadoInputCR;
}
export const InputCR: React.FC<TextLabelProps> = ({
label,
type= 'normal',
helperText,
LabelColor,
required = false,
messageErrors='',
onChange,
iconos = [],
classNameTextfield='m-2',
resaltar,
...props
}) => {
const refTextArea = useRef<HTMLTextAreaElement>(null);
const classNameLabel = LabelColor ?? '';
// El label (arriba del campo) apunta al campo: click en el label lo enfoca
const idAuto = useId();
const idCampo = props.id ?? idAuto;
const conError = messageErrors.trim().length !== 0;
// const onFocusInput = ()=>{
//     setisFocusableSelect(!isFocusableSelect)
// }

// Íconos: el texto se corre para no quedar debajo de ellos
const izquierda = iconos.filter((icono) => (icono.position ?? 'left') === 'left')
const derecha = iconos.filter((icono) => icono.position === 'right')
const estiloInput: React.CSSProperties = {
    ...props.style,
    ...(izquierda.length ? { paddingLeft: izquierda.length * ANCHO_ICONO + 8 } : {}),
    ...(derecha.length ? { paddingRight: derecha.length * ANCHO_ICONO + 8 } : {}),
}
const renderIconos = () => (
    <>
        {[...izquierda.map((icono, i) => ({ icono, lado: 'left' as const, i })), ...derecha.map((icono, i) => ({ icono, lado: 'right' as const, i }))]
            .map(({ icono, lado, i }) => (
                <span
                    key={`${lado}-${i}`}
                    className={`textfield-icono textfield-icono--${lado}`}
                    style={{
                        [lado]: 1 + i * ANCHO_ICONO,
                        backgroundColor: icono.background === true ? FONDO_GRIS : icono.background || undefined,
                    }}
                >
                    {icono.icon}
                </span>
            ))}
    </>
)

const renderInput = (typeInput:HTMLInputTypeAttribute) => (
    <div>
        <div
        className="textfield-filled"
        >
        <input
            type={typeInput}
            className={`textfield-input input-mode-actual ${messageErrors.trim().length !==0 && 'border-danger'}`}
            placeholder=" "
            required={required}
            {...props}
            id={idCampo}
            style={estiloInput}
            onChange={onChange}
        />
            
            {renderIconos()}
        </div>
    </div>
);

const renderTextArea = () => {
        const handleDateChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
           const rawValue = e.target.value; // "2026-05-20"
           console.log({rawValue});
            onChange?.({
                target: {
                    value: rawValue,   // seguís mandando el string para el input
                    type: 'string'
                },
                currentTarget: { value: rawValue, type: "string" },
                type: 'string'
            } as React.ChangeEvent<HTMLInputElement>);
    };
    
    return (
        <div>
            <div
            className="textfield-filled"
            >
            {/* Con resaltar: el texto se ve en la copia de encima; el textarea solo deja ver el cursor y la selección */}
            {resaltar && <FondoResaltado textarea={refTextArea} texto={String(props.value ?? '')} resaltado={resaltar} />}
            <textarea
                ref={refTextArea}
                className={`textfield-input input-mode-actual form-control ${messageErrors.trim().length !==0 && 'border-danger'}`}
                placeholder=" "
                required={required}
                style={{height: '90px', ...(resaltar ? { color: 'transparent', caretColor: 'var(--cr-color)' } : {})}}
                onChange={handleDateChange}
                {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
                id={idCampo}
            />
            </div>
        </div>
    )
}

const renderInputDate = (typeInput:HTMLInputTypeAttribute) => {
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
           const rawValue = e.target.value; // "2026-05-20"
           console.log({rawValue});
            onChange?.({
                target: {
                    value: rawValue,   // seguís mandando el string para el input
                    type: 'string'
                },
                currentTarget: { value: rawValue, type: "string" },
                type: 'string'
            } as React.ChangeEvent<HTMLInputElement>);
    };
    
    return (
        <div className="">
            <div
            className={`textfield-filled ${classNameTextfield}`}
            >
            <input
            maxLength={typeInput === 'date' ? 10 : undefined}
                type={typeInput}
                className={`textfield-input input-mode-actual ${messageErrors.trim().length !==0 && 'border-danger'}`}
                placeholder=" "
                required={required}
                {...props}
                id={idCampo}
                style={estiloInput}
                onChange={typeInput === 'date' ? handleDateChange : onChange}
            />
                {renderIconos()}
            </div>
        </div>
    )
}
const renderxType = (type:typeInput)=>{
    switch (type) {
        case 'normal':
            return (
                <>
                {renderInput('text')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        // Numérico (acepta min, max y step)
        case 'number':
            return (
                <>
                {renderInput('number')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        case 'password':
            return (
                <>
                {renderInput('password')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        case 'date':
            return (
                <>
                {renderInputDate('date')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        case 'datetime':
            return (
                <>
                {renderInputDate('datetime-local')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        // Hora del día (HH:mm)
        case 'time':
            return (
                <>
                {renderInputDate('time')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        case 'multi-select':
            return (
                <>
                {renderInput('multi-select')}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        case 'text-area':
            return (
                <>
                {renderTextArea()}
                {helperText && <span className="small">{helperText}</span>}
                </>
            );
        default:
            break;
    }
}
return (
    <div className={`input-textfield ${classNameTextfield}`} >
        {/* Label arriba del campo; sin label (ej. InputLabel, que pone el suyo) no ocupa lugar */}
        {label && (
            <label htmlFor={idCampo} className={`textfield-label-arriba ${conError ? 'text-danger' : classNameLabel}`}>
                {label}{required && <span className="text-danger"> *</span>}
            </label>
        )}
        <div >
            {renderxType(type)}
        </div>
        {
            messageErrors.trim().length !==0 && (
                <span className="text-danger fw-bold px-2 m-0" style={{fontSize: '11px'}}>
                    {messageErrors.trim().length !==0 && messageErrors }
                </span>
            )
        }
    </div>
)
};
