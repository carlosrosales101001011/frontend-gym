import { capitalizar } from "@/helpers/capitalize";
import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { LogoEmpresa } from "@/components/LogoEmpresa/LogoEmpresa";

type Props = {
  items: MenuItemType[];
  isOpenSideBar:boolean;
};

export type MenuItemType = {
  id_modulouser: number;
  id_seccion: number;

  seccion: {
    id: number;
    subSeccion: string;
    label: string;
    url: string;
  };
};

const LeftSidebar: React.FC<Props> = ({ items }) => {
  const urlPath = location.pathname;
  // Los enlaces usan la url del módulo de la URL (/:url_modulo/:seccion)
  const { url_modulo } = useParams();
  const rutaSeccion = (item: MenuItemType) => `/${url_modulo}/${item.seccion.url}`;

  // AGRUPAR POR SUBSECTION
  const groupedItems = useMemo(() => {
    return items.reduce<Record<string, MenuItemType[]>>((acc, item) => {
      const key = item.seccion.subSeccion;

      if (!acc[key]) {
        acc[key] = [];
      }

      acc[key].push(item);

      return acc;
    }, {});
  }, [items]);
  return (
    <aside className="sidebar__contenido">
      {/* Con el sidebar abierto el logo va aquí; cerrado, en el topbar */}
      <div className="sidebar__logo">
        <LogoEmpresa alto={40} />
      </div>
      <nav className="sidebar__menu" aria-label="Secciones del módulo">
        {Object.entries(groupedItems).map(([subSeccion, sections]) => (
          <div key={subSeccion} className="sidebar__grupo">
            <div className="sidebar__titulo">{subSeccion}</div>
            {sections.map(item => {
              const ruta = rutaSeccion(item);
              const activa = ruta === urlPath;
              return (
                <Link
                  key={`${item.id_modulouser}-${item.id_seccion}-${item.seccion.id}`}
                  to={ruta}
                  reloadDocument={!activa}
                  className={`sidebar-link ${activa ? 'sidebar-link-focus' : ''}`}
                  aria-current={activa ? 'page' : undefined}
                >
                  {capitalizar(item.seccion.label)}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default LeftSidebar;