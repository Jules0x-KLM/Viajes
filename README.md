# ViajesAI

Plataforma web moderna de planificación inteligente de viajes impulsada por IA.

## Qué incluye

- Landing premium inspirada en plataformas de viajes modernas
- **Viaje Sorpresa**: Descubrimiento de destinos por presupuesto - ingresa tu presupuesto y recibe 6 destinos sugeridos por IA
- Flujo de planificación por pasos con perfiles múltiples
- Generación de itinerarios día por día con interfaz por pestañas (itinerario, vuelos, hoteles, restaurantes, presupuesto)
- Recomendaciones de hoteles, restaurantes y experiencias
- Presupuesto estimado con escenarios ahorro, balance y premium
- Rutas API para descubrimiento de destinos (`/api/discover`) y planificación completa (`/api/plan`)
- Modo demo automático cuando no existe `OPENAI_API_KEY`
- Modo estricto opcional (`REQUIRE_OPENAI=true`) para bloquear fallback demo

## Stack

- Next.js 15
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- OpenAI SDK

## Variables de entorno

Crea un archivo `.env.local` a partir de `.env.example`.

```env
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_MODEL=gpt-4.1-mini
REQUIRE_OPENAI=true
```

Si no defines la clave, la plataforma seguirá funcionando con un generador demo local.
Con `REQUIRE_OPENAI=true`, si la clave no está bien configurada la app muestra error y no usa datos demo.
Si defines `REQUIRE_OPENAI=true`, la API fallará explícitamente cuando OpenAI no esté disponible.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`

## Flujo principal

1. El usuario entra en la landing.
2. Inicia el asistente de viaje.
3. Define destino, duración, presupuesto, ritmo y perfiles del grupo.
4. La plataforma genera un plan personalizado.
5. El usuario puede volver a editar el viaje o crear uno nuevo.

## Estructura relevante

- `src/app/page.tsx`: entrada principal
- `src/app/api/plan/route.ts`: endpoint de generación
- `src/components/planner-experience.tsx`: orquestación de vistas
- `src/components/trip-wizard.tsx`: asistente de configuración del viaje
- `src/components/itinerary-view.tsx`: vista final del itinerario
- `src/lib/trip-planner.ts`: lógica IA + fallback local configurable (modo estricto)
- `src/types/trip.ts`: contratos tipados

## Estado en este entorno

La base del proyecto quedó creada y documentada.

Node y npm ya están disponibles en este entorno; puedes ejecutar scripts normalmente.
