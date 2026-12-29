import { useEffect, useState } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import { InputCR } from '@/components/TextFields/InputCR'
import { InputSelectCR } from '@/components/TextFields/InputSelectCR'
import { ButtonCR } from '@/components/Button/ButtonCR'
import { useTerminologiaPersona } from '@/hook/usePropiedadesStore'
import { useAppSelector } from '@/stores/Store'
import { usePerfilUsuarioContexto } from '../hook/perfilUsuarioContexto'
import { usePerfilUsuario, type CambiosSistema, type OpcionColaborador } from '../hook/usePerfilUsuario'

/** Opción "sin colaborador" del select Empleado */
const SIN_EMPLEADO: OpcionColaborador = { value: 0, label: '— Sin colaborador —' }

/** Estado del usuario (users.id_estado): 1 activo, 0 inactivo */
const OPCIONES_ESTADO = [
  { value: 1, label: 'Activo' },
  { value: 0, label: 'Inactivo' },
]

/**
 * Datos de sistema del usuario: usuario (login), super usuario, rol, empleado (colaborador vinculado) y estado.
 * Edita quien lo registró o un super usuario; "super usuario" solo lo cambia un super usuario; el estado propio no se cambia.
 */
export const TabDatosSistema = () => {
  const { perfil, recargar } = usePerfilUsuarioContexto()
  const { actualizarSistema, obtenerColaboradores } = usePerfilUsuario()
  const { data: dataRoles, cargar: cargarRoles } = useTerminologiaPersona('userRoles')
  const [colaboradores, setColaboradores] = useState<OpcionColaborador[]>([])
  const [guardando, setGuardando] = useState(false)

  const usuario = perfil!.usuario
  const { puedeEditar, puedeMarcarSuper } = perfil!
  const [nombreUsuario, setNombreUsuario] = useState(usuario.usuario ?? '')
  const [superUsuario, setSuperUsuario] = useState(usuario.is_super_user)
  const [idRol, setIdRol] = useState(usuario.id_rol ?? 0)
  const [idEmpl, setIdEmpl] = useState(usuario.id_empl ?? 0)
  const [idEstado, setIdEstado] = useState(usuario.id_estado)
  const esPropio = useAppSelector((state) => state.SESION.usuario?.id) === usuario.id

  useEffect(() => {
    cargarRoles()
    obtenerColaboradores().then(setColaboradores).catch((error) => console.log(error))
  }, [])

  // Solo se envía lo que cambió
  const cambios: CambiosSistema = {
    ...(nombreUsuario.trim() !== (usuario.usuario ?? '') ? { usuario: nombreUsuario.trim() } : {}),
    ...(superUsuario !== usuario.is_super_user ? { is_super_user: superUsuario } : {}),
    ...(idRol && idRol !== usuario.id_rol ? { id_rol: idRol } : {}),
    ...(idEmpl !== (usuario.id_empl ?? 0) ? { id_empl: idEmpl } : {}),
    ...(idEstado !== usuario.id_estado ? { id_estado: idEstado } : {}),
  }
  const hayCambios = Object.keys(cambios).length > 0

  const onGuardar = async () => {
    setGuardando(true)
    if (await actualizarSistema(usuario.id, cambios)) await recargar()
    setGuardando(false)
  }

  return (
    <div className="m-3">
      {!puedeEditar && (
        <p className="small opacity-75">Solo quien registró a este usuario o un super usuario puede modificar estos datos.</p>
      )}
      <fieldset disabled={!puedeEditar} style={puedeEditar ? undefined : { pointerEvents: 'none' }}>
        <Row className="g-3">
          <Col lg={6}>
            {/* Con el que inicia sesión (además del email) */}
            <InputCR
              label="Usuario"
              value={nombreUsuario}
              maxLength={30}
              onChange={(e) => setNombreUsuario(e.target.value)}
            />
          </Col>
          <Col xs={12}>
            <Form.Check
              type="switch"
              id="perfil-usuario-super"
              label="Super usuario"
              checked={superUsuario}
              disabled={!puedeMarcarSuper}
              onChange={(e) => setSuperUsuario(e.target.checked)}
            />
            {puedeEditar && !puedeMarcarSuper && (
              <div className="small opacity-75 mt-1">Solo un super usuario puede cambiar esto (y no sobre sí mismo).</div>
            )}
          </Col>
          <Col lg={6}>
            <InputSelectCR
              label="Rol"
              options={dataRoles}
              defaultValue={idRol ? String(idRol) : ''}
              onChange={(e) => setIdRol(Number(e.target.value))}
            />
          </Col>
          <Col lg={6}>
            {/* key: se monta cuando llegan los colaboradores, para que muestre el elegido */}
            <InputSelectCR
              key={colaboradores.length}
              label="Empleado"
              options={[SIN_EMPLEADO, ...colaboradores]}
              defaultValue={String(idEmpl)}
              onChange={(e) => setIdEmpl(Number(e.target.value))}
            />
            {idEmpl > 0 && (
              <div className="small opacity-75 mt-1">Nombres, apellidos y correos del usuario se toman del colaborador.</div>
            )}
          </Col>
          <Col lg={6}>
            <InputSelectCR
              label="Estado"
              options={OPCIONES_ESTADO}
              defaultValue={String(idEstado)}
              disabled={esPropio}
              onChange={(e) => setIdEstado(Number(e.target.value))}
            />
            {puedeEditar && esPropio && (
              <div className="small opacity-75 mt-1">No puedes cambiar tu propio estado.</div>
            )}
          </Col>
        </Row>
      </fieldset>
      {puedeEditar && (
        <ButtonCR className="mt-3" label={guardando ? 'Guardando...' : 'Guardar'} onClick={onGuardar} disabled={!hayCambios || guardando} />
      )}
    </div>
  )
}
