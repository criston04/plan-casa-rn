# Plan en casa (React Native)

App móvil para entrenar en casa y bajar de peso: rutina del día con contador de series y temporizador de descanso, registro de peso con proyección de la meta y registro de comidas contra una meta calórica.

Es la versión en React Native de mi app Android nativa "Plan en casa" (Kotlin y Jetpack Compose).

| Capa | Tecnología |
|---|---|
| App | React Native 0.88, Expo SDK 58, TypeScript |
| Navegación | Expo Router (pestañas con dock flotante propio) |
| Diseño | El mismo sistema de la versión Android: marfil, tinta y ámbar, Bricolage Grotesque y Karla, `react-native-svg` para los anillos |
| Estado | TanStack Query (datos), Zustand (sesión de entrenamiento) |
| Datos | Firebase Authentication (anónima) y Firestore, o AsyncStorage sin conexión |
| Pruebas | Jest (`jest-expo`) y React Native Testing Library |
| Verificación | `npm run verify`: tipos, lint y pruebas (workflow de GitHub Actions incluido) |

## Pantallas

- **Hoy:** rutina fija de 5 días (lunes a viernes) sin equipo. Cada ejercicio tiene su contador de series. Al marcar una serie arranca el descanso, al que se le pueden sumar 15 s o saltar.
- **Peso:** registro diario, historial y proyección. El ritmo semanal sale de una recta de mínimos cuadrados, y con él se calculan las semanas que faltan para la meta.
- **Comida:** comidas del día con sus calorías, lo que queda de la meta o cuánto te pasaste.
- **Perfil:** datos para la meta calórica (Mifflin-St Jeor por actividad, con 500 kcal de déficit y un mínimo seguro).

## Arquitectura

```
src/
├── app/            # Rutas de Expo Router: solo re-exportan las pantallas
├── domain/         # Reglas puras sin React: calorías, rutina, proyección, validación
├── data/
│   ├── repositories.ts       # Interfaces (patrón Repository)
│   ├── local/                # Adaptador AsyncStorage
│   ├── firebase/             # Adaptador Firebase (Auth + Firestore)
│   ├── createRepositories.ts # Elige el adaptador según la configuración
│   └── RepositoriesContext.tsx
├── features/       # Una carpeta por pestaña: pantalla, hooks de datos y componentes
├── ui/             # Componentes base accesibles y tema
└── test/           # Repositorios falsos en memoria y helper de render
```

- **Repository + Adapter:** las pantallas solo conocen las interfaces de `repositories.ts`. `createRepositories` usa Firebase si hay configuración en `.env`; si no, AsyncStorage. Así la app funciona sin conexión y las pruebas usan repositorios falsos en memoria.
- **Dominio puro:** cálculos y validaciones viven fuera de React, así que se prueban con pruebas unitarias simples.
- **Estado:** los datos persistentes van por TanStack Query (caché e invalidación después de cada mutación). El estado efímero de la sesión, como las series y el descanso, va en un store de Zustand.
- **Accesibilidad:** botones con rol y etiqueta descriptiva, encabezados marcados, avisos con `accessibilityLiveRegion` y áreas táctiles de 48 dp como mínimo.

## Ejecutar

Requisitos: Node.js 22 o superior.

```bash
npm install
npm start        # Expo: escanear el QR con Expo Go o abrir un emulador
npm run web      # versión web en http://localhost:8081
```

### Firebase (opcional)

1. Crear un proyecto en la consola de Firebase. Activar **Authentication → Anónimo** y **Firestore**.
2. Copiar `.env.example` a `.env` y completar los datos de la app web del proyecto.
3. Publicar las reglas de `firestore.rules`: cada usuario solo puede leer y escribir en `users/{uid}`.

Sin `.env`, la app guarda todo en el dispositivo y Perfil lo indica.

## Pruebas

```bash
npm run verify     # todo junto: tipos, lint y pruebas
npm test           # Jest + React Native Testing Library
npm run typecheck  # TypeScript
npm run lint       # ESLint (configuración de Expo)
```

El workflow `.github/workflows/ci.yml` ejecuta los mismos pasos en GitHub Actions.

Hay pruebas del dominio (calorías, proyección, rutina, validación), del adaptador de AsyncStorage, del store de Zustand y de las pantallas. Las pantallas se renderizan con repositorios falsos: así se prueban el temporizador con timers falsos, los formularios y los errores de validación.
