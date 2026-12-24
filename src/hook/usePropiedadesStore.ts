import { useState, useCallback } from 'react';
import httpClient from '@/common/helpers/httpClient';
import type { OpcionesSelect } from '@/types/props';

export const obtenerPropiedadxEntidadxGrupoxSub = async (
  entidad: string,
  grupo: string,
  sub: string
) => {
  try {
    const { data } = await httpClient.get(
      `/terminologia/entidad/${entidad}/grupo/${grupo}/subgrupo/${sub}`
    );
    return data;
  } catch (error) {
    console.log(error);
  }
};
export const obtenerDistritosProv = async (sub:string) => {
  try {
    const { data } = await httpClient.get(
      `/ubigeo/prov/${sub}`
    );
    console.log({data});
    
    return data.lista
  } catch (error) {
    console.log(error);
  }
};

const useTerminologia = (entidad: string, grupo: string, sub: string) => {
  const [data, setData] = useState<OpcionesSelect[]>([]);

  const cargar = useCallback(async () => {
    const response =
      entidad === 'persona' && grupo === 'distrito'
        ? await obtenerDistritosProv(sub)
        : await obtenerPropiedadxEntidadxGrupoxSub(entidad, grupo, sub);

    setData(response ?? []);
    return response;
  }, [entidad, grupo, sub]);

  return { data, cargar };
};

// Único lugar donde escribes entidad/grupo/sub
const TERMINOLOGIAS = {
  GeneroPersona: ['persona', 'razgo', 'genero'],
  EstadoCivilPersona: ['persona', 'razgo', 'estado-civil'],
  TipoDeDocumentoPersona: ['persona', 'razgo', 'tipo-documento'],
  cargosEmpleado: ['rrhh', 'contrato-colaborador', 'cargo'],
  departamentosEmpleado: ['rrhh', 'contrato-colaborador', 'departamento'],
  estadosContratoEmpleado: ['rrhh', 'contrato-colaborador', 'estado'],
  estadosEntidad: ['estado', 'entidad', 'estado'],
  codigoOficialMoneda: ['finanzas', 'moneda', 'codigo-oficial'],
  frecuenciaPagoPlanilla: ['rrhh', 'contrato-colaborador', 'frecuencia-pago'],
  tipoContratoPlanilla: ['rrhh', 'contrato-colaborador', 'tipo'],
  tipoComprobantes: ['finanzas', 'comprobante', 'tipo'],
  bancos: ['finanzas', 'banco', 'tipo'],
  tipoCuentaBancaria: ['finanzas', 'cuenta-bancaria', 'tipo'],
  parientes: ['persona', 'pariente', 'tipo'],
  unidadMedida: ['finanzas', 'unidad-medida', 'tipo'],
  tipoCuentas: ['finanzas', 'cuenta-bancaria', 'tipo-cuenta'],
  tipoMonto: ['todo', 'todo', 'tipo-numero'], //MONTO O PORCENTAJE
  aplicarSobre: ['todo', 'todo', 'aplicar-sobre'], //Venta, Compra o Ambos
  baseCalculo: ['todo', 'todo', 'base-calculo'], //Total, Cantidad, Subtotal, Sobre el anterior
  tipoModulo: ['modulo', 'tipo', 'tipo'], //Modulo, Submodulo, Seccion
  entidadSistema: ['entidad', 'entidad', 'entidad'], //Modulo, Seccion, Usuario, Egreso, Ingreso
  grupoFinanzas: ['finanzas', 'grupo', 'tipo'], //RR.HH., 
  tipoMovimientoFinanzas: ['finanzas', 'movimiento', 'tipo'], //Ingreso, Egreso
  tipoSucursal: ['entidad', 'sucursal', 'tipo'], //Matriz, Sucursal, Agencia
  userRoles: ['usuario', 'rol', 'tipo'], //Administrador, Normal
  categoriaProducto: ['producto', 'tipo', 'categoria'],
  marcaProducto: ['producto', 'tipo', 'marca'],
  tipoMovimientoProducto: ['producto', 'tipo', 'movimiento'],
  motivoEntradaMovimientoProducto: ['producto-movimiento', 'entrada', 'motivo'],
  motivoSalidaMovimientoProducto: ['producto-movimiento', 'salida', 'motivo'],
  tipoPromocion: ['promocion', 'tipo', 'tipo'], //Descuento porcentual, monto fijo, 2x1, etc.
  tipoTarifaPrograma: ['programa', 'tipo', 'tarifa'], //Descuento porcentual, monto fijo, 2x1, etc.
  categoriaPrograma: ['programa', 'categoria', 'tipo'],
  origenVenta: ['venta', 'origen', 'tipo'],
  formaPagoVenta: ['venta', 'forma-pago', 'tipo'],
  subtipoCliente: ['persona', 'cliente', 'subtipo'], //persona.id_subtipo de los clientes
  tipoClienteVenta: ['venta', 'cliente', 'tipo'], //Nuevo, Renovación... (venta.id_tipo_cli)
  tipoEventoAsistencia: ['persona', 'asistencia', 'tipo'], //Manual, Huella, Facial (persona_eventos_asistencia.id_tipo_evento)
  subtipoAsistencia: ['asistencia', 'tipo', 'persona'], //Entrada, Salida, Refrigerio... (persona_eventos_asistencia.id_subtipo)
  distritosLima: ['persona', 'distrito', 'Lima'],
  distritosCallao: ['persona', 'distrito', 'Callao'],
  motivoCompromisoPago: ['compromiso', 'pago', 'motivo'], //compromisos_pago_cliente.id_motivo
  estadoCompromisoPago: ['compromiso', 'pago', 'estado'], //compromisos_pago_cliente.id_estado
  unidadIngrediente: ['nutricion', 'ingrediente', 'unidad'], //Gramo, Taza... (ingrediente_unidad.id_unidad)
  alergenoIngrediente: ['nutricion', 'alergenos', 'alimentos'], //Gluten, Lácteos... (ingrediente_alergeno.id_alergeno); se registran en Gestión de alérgenos
  // Pestaña Antecedentes del perfil del paciente (insertadas con un .sql que ya se borró)
  antecedentesPersonales: ['perfil-paciente', 'tipos-antecedentes', 'antecedentes_personales'],
  antecedentesFamiliares: ['perfil-paciente', 'tipos-antecedentes', 'antecedentes_familiares'],
  lesionesPaciente: ['perfil-paciente', 'tipos-antecedentes', 'lesiones'],
  alergiasIntoleranciasPaciente: ['perfil-paciente', 'tipos-antecedentes', 'alergias_intolerancias'],
  // Card Objetivo principal del perfil del paciente (back/sql/seed-perfil-paciente-objetivos.sql)
  objetivosPrincipales: ['perfil-paciente', 'tipos-objetivos', 'objetivos_principales'],
  // Tipos del módulo Recordatorios (recordatorio.id_tipo)
  tiposRecordatorio: ['recordatorio', 'recordatorio', 'tipo'],
  
} as const;

export type TerminologiaKey = keyof typeof TERMINOLOGIAS;
export const useTerminologiaPersona = (key: TerminologiaKey) => {
  const [entidad, grupo, sub] = TERMINOLOGIAS[key];
  return useTerminologia(entidad, grupo, sub);
};