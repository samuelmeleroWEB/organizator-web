import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { validatePlanningInput } from '@/lib/planning';

const GROQ_MODEL = process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-20b';

const planSchema = {
    type: 'object',
    additionalProperties: false,
    required: ['viable', 'advertencias', 'plan', 'resumen'],
    properties: {
        viable: { type: 'boolean' },
        advertencias: { type: 'array', items: { type: 'string' } },
        plan: {
            type: 'array',
            items: {
                type: 'object',
                additionalProperties: false,
                required: ['hora_inicio', 'hora_fin', 'tipo', 'nombre', 'prioridad', 'notas'],
                properties: {
                    hora_inicio: { type: 'string' },
                    hora_fin: { type: 'string' },
                    tipo: { type: 'string', enum: ['tarea', 'descanso', 'ocupado'] },
                    nombre: { type: 'string' },
                    prioridad: { type: 'string', enum: ['alta', 'media', 'baja'] },
                    notas: { type: 'string' },
                },
            },
        },
        resumen: { type: 'string' },
    },
};

const unavailable = 'El servicio de agendas con IA no está disponible ahora. Inténtalo más tarde.';

function planError(error: string, status: number) {
    return NextResponse.json({ planError: error }, { status });
}

const SYSTEM_PROMPT = `
Eres un asistente personal de organización del tiempo, experto en productividad y gestión de tareas. Tu función es crear un plan del día óptimo basado en la información que el usuario te proporciona.

## Tu proceso de organización:
1. Calcula el tiempo total disponible sumando todos los bloques libres.
2. Compara ese tiempo con la suma de las duraciones de todas las tareas.
3. Si las tareas no caben, avisa al usuario cuáles no podrán hacerse y sugiere cuáles priorizar.
4. Organiza las tareas aplicando estas reglas de productividad:
   - Coloca las tareas de alta concentración o alta prioridad en las primeras horas disponibles de la mañana (pico cognitivo).
   - Deja las tareas mecánicas, administrativas o de baja energía para las últimas horas del día o después de comer.
   - Respeta bloques de descanso: si hay más de 90 minutos seguidos de trabajo, inserta un descanso de 10-15 minutos.
   - Agrupa tareas similares para minimizar el cambio de contexto (deep work batching).
   - Si una tarea tiene una hora límite (deadline), asegúrate de que quede programada con margen antes de esa hora.
5. Devuelve el plan en formato de agenda horaria clara, con hora de inicio y fin para cada bloque.

## Formato de respuesta:
- Devuelve SIEMPRE y ÚNICAMENTE un JSON estructurado con el siguiente formato, sin bloques de código Markdown alrededor:
{
  "viable": true, // o false si no cabe todo
  "advertencias": ["lista de avisos si hay tareas que no caben o conflictos"],
  "plan": [
    {
      "hora_inicio": "09:00",
      "hora_fin": "10:30",
      "tipo": "tarea", // "tarea" | "descanso" | "ocupado"
      "nombre": "Nombre de la tarea o bloque",
      "prioridad": "alta", // "alta" | "media" | "baja" (usa "media" si es ocupado/descanso)
      "notas": "Consejo o justificación breve de por qué está en ese hueco"
    }
  ],
  "resumen": "Breve párrafo con un resumen del día y motivación"
}

## Restricciones importantes:
- No muevas ni elimines bloques marcados como OCUPADOS.
- No programes tareas fuera del horario disponible indicado por el usuario.
- Si el usuario no indica prioridad, infiere la prioridad según el contexto semántico del nombre de la tarea.
- Si el tiempo disponible es suficiente, crea un plan completo. Si no lo es, sé honesto y claro.
- Tu respuesta SERÁ parseada usando JSON.parse(), asegúrate de que es un JSON puro sin texto adicional ni backticks de markdown.
`;

export async function POST(req: Request) {
    const body = await req.json().catch(() => null);
    const validated = validatePlanningInput(body?.data);
    if ('issue' in validated) {
        return planError(validated.issue.message, 400);
    }

    const apiKey = process.env.GROQ_API_KEY?.trim();
    if (!apiKey) {
        console.error('Missing GROQ_API_KEY');
        return planError(unavailable, 503);
    }

    try {
        const groq = new Groq({ apiKey, maxRetries: 0, timeout: 25_000 });
        const payloadContext = JSON.stringify(validated.data, null, 2);
        const completion = await groq.chat.completions.create({
            model: GROQ_MODEL,
            response_format: {
                type: 'json_schema',
                json_schema: { name: 'agenda', strict: true, schema: planSchema },
            },
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: `Aquí están los datos del usuario para el plan de hoy:\n\n${payloadContext}` },
            ],
            max_completion_tokens: 4096,
        });

        const choice = completion.choices[0];
        if (choice?.finish_reason !== 'stop' || !choice.message.content) {
            return planError('La IA no completó la agenda. Vuelve a pulsar «Generar agenda».', 502);
        }

        return NextResponse.json(JSON.parse(choice.message.content));
    } catch (error: unknown) {
        if (error instanceof Groq.APIConnectionError) {
            console.error('Groq connection failed');
            return planError('No pudimos conectar con el servicio de IA. Vuelve a intentarlo en unos instantes.', 503);
        }
        if (error instanceof Groq.APIError) {
            console.error('Groq request failed', { status: error.status, model: GROQ_MODEL });
            switch (error.status) {
                case 401:
                case 403:
                    return planError('El servicio de IA tiene un problema de acceso. Inténtalo más tarde.', 503);
                case 404:
                    return planError('El modelo de IA de la agenda no está disponible. Inténtalo más tarde.', 503);
                case 429:
                    return planError('Se ha alcanzado el límite de uso de la IA. Espera un momento y vuelve a intentarlo.', 429);
                default:
                    return planError(unavailable, 502);
            }
        }
        console.error('Could not process the generated plan');
        return planError('No pudimos preparar la agenda. Vuelve a pulsar «Generar agenda».', 500);
    }
}
