import React, { useId, useRef } from "react";
import type { SelectHTMLAttributes, ReactNode } from "react";
import Select, { type SingleValue, type StylesConfig } from 'react-select'
interface SelectOption {
  value: number;
  label: string;
}

interface SelectCRProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "multiple"> {
  label: string;
  options: SelectOption[];
  multiple?: boolean;
  messageErrors?: string;
  LabelColor?: "text-danger" | "text-warning" | "text-success" | "text-primary";
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  defaultValue?:string;
  required?: boolean;
  autoFocus?: boolean;
  classNameTextfield?: string;
  onBlur?: (event: React.FocusEvent<HTMLElement>) => void;
}
export const InputSelectCR: React.FC<SelectCRProps> = ({
  label,
  options = [],
  messageErrors = "",
  LabelColor,
  onChange,
  defaultValue,
  required = false,
  autoFocus = false,
  onBlur,
  disabled = false,
  classNameTextfield='m-2'
}) => {
  const hasError = messageErrors.trim().length !== 0;
  const classNameLabel = LabelColor ?? "";
  const ref = useRef(null)
  // El label (arriba del campo) apunta al select: click en el label lo abre
  const idCampo = useId()
const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
  onBlur?.(event);
};

const selectedOption = options?.find((opt) => opt.value === Number(defaultValue));
  const onChange1 = (option: SingleValue<SelectOption>)=>{
  const val = option?.value ?? 0;

  if (onChange) {
    // Creamos un evento sintético que simula un <select> nativo
    onChange({
      target: { value: String(val), type: "number" },
      currentTarget: { value: String(val), type: "number" },
      type: "number"
    } as unknown as React.ChangeEvent<HTMLSelectElement>);
  }
  }
const OPTION_HEIGHT = 32; // 30px minHeight + 2px de separación entre opciones
const VISIBLE_OPTIONS = 5;
// Sin colores acá: los colores viven en _TextFields.scss, tomados de _variables-custom.scss.
// `unstyled` (ver <Select>) apaga los estilos inline de react-select para que mande el CSS.
const customStyles: StylesConfig<SelectOption, false> = {
  option: (provided) => ({
    ...provided,
    padding: '6px 10px',
    minHeight: '30px',
    display: 'flex',
    alignItems: 'center',
    fontSize: '13px',
  }),
    control: (provided) => ({
    ...provided,
    minHeight: 32,
    height: 32,
  }),
  valueContainer: (provided) => ({
    ...provided,
    height: 32,
    padding: '0 10px',
  }),
  indicatorsContainer: (provided) => ({
    ...provided,
    height: 32,
  }),
  input: (provided) => ({
    ...provided,
    margin: 0,
    padding: 0,
  }),
  // El menú se renderiza en un portal (ver menuPortalTarget), por eso necesita
  // su propio z-index alto: así no queda recortado por el overflow ni tapado
  // por otras cards/elementos del formulario.
  menuPortal: (provided) => ({
    ...provided,
    zIndex: 9999,
  }),
};

  return (
    <div className={`input-textfield ${classNameTextfield}`}>
      {/* Label arriba del campo; sin label no ocupa lugar */}
      {label && (
        <label htmlFor={idCampo} className={`textfield-label-arriba ${hasError ? "text-danger" : classNameLabel}`}>
          {label}{required && <span className="text-danger"> *</span>}
        </label>
      )}
      {/* Error en rojo (ver _TextFields.scss); el foco lo pinta react-select y el label usa :focus-within */}
      <div className={`textfield-filled inputselect ${hasError ? 'inputselect--error' : ''}`}>
        <Select
          className="inputselect__select"
          unstyled
          styles={customStyles}
          onChange={onChange1}
          onBlur={handleBlur}
          value={selectedOption}
          classNamePrefix="react-select"
          options={options}
          ref={ref}
          inputId={idCampo}
          placeholder='Seleccionar'
          autoFocus={autoFocus}
          isDisabled={disabled}
          maxMenuHeight={OPTION_HEIGHT * VISIBLE_OPTIONS}
          noOptionsMessage={() => 'Sin opciones'}
          menuPortalTarget={document.body}
          menuPosition="fixed"
        />
      </div>
      {
        messageErrors.trim().length !==0 && (
          <span className="text-danger fw-bold px-2 m-0" style={{fontSize: '11px'}}>
            {messageErrors.trim().length !==0 && messageErrors }
          </span>
        )
      }
    </div>
  );
};