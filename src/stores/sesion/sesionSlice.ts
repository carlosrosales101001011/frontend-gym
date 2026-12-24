import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** Usuario logueado (GET /user/me) */
export type UsuarioSesionProps = {
    id: number,
    /** uuid del usuario: abre su perfil (modal "Mi perfil" del home) */
    uuid?: string,
    nombres: string,
    apellidos: string,
    /** Nombre de usuario para iniciar sesión (se muestra como @usuario); null en los usuarios creados antes */
    usuario?: string | null,
    label_rol: string,
    /** Puede otorgar cualquier permiso y cambiar contraseñas de otros usuarios */
    is_super_user?: boolean,
    /** Empresa del usuario (users.id_empresa); 0 o null si no tiene */
    id_empresa?: number | null,
    /** Sucursal del usuario (users.id_sucursal); null si no tiene */
    id_sucursal?: number | null,
    /** Foto de su colaborador (última imagen y encuadre); null si no tiene */
    avatar?: AvatarPersonaProps | null,
}

/** Foto de una persona tal como la devuelve el backend (url de blob_storage y encuadre) */
export type AvatarPersonaProps = {
    url_avatar_ultimo: string,
    avatar_x_ultimo: number | null,
    avatar_y_ultimo: number | null,
    avatar_zoom_ultimo: number | null,
}
export type sesionState = {
    usuario: UsuarioSesionProps | null,
}
export const sesionInitialState: sesionState = {
    usuario: null,
};

export const sesionSlice = createSlice({
    name: "SESION",
    initialState: sesionInitialState,
    reducers: {
        onSetUsuarioSesion: (state, action: PayloadAction<UsuarioSesionProps | null>) => {
            state.usuario = action.payload
        },
    },
});

export const { onSetUsuarioSesion } = sesionSlice.actions;
