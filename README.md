# Restaurante Peruano — Sistema de reservas

Aplicación web desarrollada con React para reservar mesas en un restaurante de comida peruana. Incluye flujo de
reserva para el cliente y un panel de administración para gestionar reservas, mesas, carta y horarios.

## Tecnologías

- React 18 (Create React App)
- React Router DOM
- Bootstrap 5
- CSS propio
- localStorage como almacenamiento del prototipo

## Requisitos

- Node.js 18 o superior
- npm 9 o superior

## Instalación

```bash
git clone [URL_DEL_REPOSITORIO]
cd "Restaurante Peruano"
npm install
```

## Ejecutar en desarrollo

```bash
npm start
```

Abre `http://localhost:3000` en el navegador.

## Compilar para producción

```bash
npm run build
```

Genera la carpeta `build` con los archivos listos para publicar en un servidor estático.

## Flujo de uso

1. En la página de inicio pulsa **Reservar mesa**.
2. Elige fecha, cantidad de personas y turno.
3. Selecciona una mesa libre en el plano.
4. Paga el adelanto simulado de **S/ 100.00**.
5. Recibe el código de reserva `RES-####`.
6. Consulta o cancela la reserva en **Mis reservas**.

## Acceso al panel

- URL: `http://localhost:3000/login`
- Correo: `admin@restreact.com`
- Contraseña: `123456`

Desde el panel se puede revisar el resumen, gestionar reservas, agregar o eliminar mesas, editar la carta y
configurar los horarios de atención.

## Gestión de la carta

En la pestaña **Gestionar Carta** del panel se puede:

- Agregar platos con nombre, descripción, precio, categoría, imagen y marca de destacado.
- Editar cualquier plato existente.
- Eliminar platos con confirmación.
- Buscar y filtrar la lista por categoría.
- Restaurar la carta original de 25 platos.

Los cambios se guardan en `localStorage` y se reflejan al instante en la página pública **Carta**.

## Pago de prueba

El sistema **no** se conecta a una pasarela real. El cobro de S/ 100 es simulado y no descuenta dinero.

- Número de tarjeta: cualquiera con al menos 4 dígitos (real o inventado).
- Vencimiento: `MM/AA` con un mes válido (por ejemplo `12/30`).
- CVV: 3 o 4 dígitos (por ejemplo `123`).

## Estructura del proyecto

```text
src/
├── App.js
├── Componentes/
│   ├── Header.jsx
│   └── Footer.jsx
├── Pages/
│   ├── Inicio.jsx
│   ├── Reservar.jsx
│   ├── ElegirMesa.jsx
│   ├── Pago.jsx
│   ├── MisReservas.jsx
│   ├── Login.jsx
│   ├── AdminPanel.jsx
│   └── Admin/
│       ├── Dashboard.jsx
│       ├── GestionReservas.jsx
│       ├── GestionMesas.jsx
│       ├── GestionCarta.jsx
│       └── GestionHorarios.jsx
└── utils/
    ├── carta.js
    ├── reservas.js
    └── tarjeta.js
```

## Datos guardados en el navegador

| Clave | Contenido |
| --- | --- |
| `listaMesas` | Mesas con nombre, capacidad, zona y forma. |
| `configHorarios` | Horarios de almuerzo y cena. |
| `historialReservas` | Reservas confirmadas o canceladas. |
| `reservaActual` | Última reserva del cliente. |
| `borradorReserva` | Datos temporales antes del pago. |
| `configMesas` | Mesas bloqueadas por mantenimiento. |
| `cartaPlatos` | Platos de la carta creados, editados o eliminados desde el panel. |
| `adminAutenticado` | Sesión del administrador. |

## Pruebas

La aplicación se validó con una prueba de extremo a extremo en Microsoft Edge (modo headless) que recorre el
flujo completo: reserva, pago simulado, confirmación, inicio de sesión, dashboard, alta y baja de mesas, cambio
de horarios y CRUD de la carta (crear, editar, eliminar y restaurar). Los 12 casos de prueba del documento se
encuentran aprobados y el build compila sin errores.

## Documentación

La documentación completa del proyecto está en:

- `Documentacion_Proyecto_Restaurante_Peruano.docx`
- `Documentacion_Proyecto_Restaurante_Peruano.pdf`

## Enlaces

- Prototipo en Figma: [COMPLETAR ENLACE]
- Repositorio GitHub: [COMPLETAR ENLACE]

## Integrantes

- [Nombre del integrante 1]
- [Nombre del integrante 2]
- [Nombre del integrante 3]
