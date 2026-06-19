import { searchFAQ, getActivitiesByDay, getVenues } from './database';
import type { ChatMessage } from '@/types';
import { CONGRESS } from './constants';

export async function getChatResponse(userMessage: string): Promise<string> {
  const normalizedMsg = userMessage.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  const faqResults = await searchFAQ(userMessage);
  if (faqResults.length > 0) {
    return faqResults[0].answer;
  }

  const dayMatch = extractDayFromMessage(normalizedMsg);
  if (dayMatch) {
    const activities = await getActivitiesByDay(dayMatch);
    if (activities.length > 0) {
      const lines = activities.map(a => {
        const venue = a.venue?.short_name || '';
        const audience = a.target_audience.join(', ');
        return `  ${a.start_time} - ${a.title} (${venue}) [${audience}]`;
      });
      const dayLabel = CONGRESS.days.find(d => d.number === dayMatch)?.label || `Día ${dayMatch}`;
      return `Programa del ${dayLabel}:\n\n${lines.join('\n')}`;
    }
  }

  if (normalizedMsg.includes('sede') || normalizedMsg.includes('donde') || normalizedMsg.includes('mapa')) {
    const venues = await getVenues();
    const lines = venues.map(v => `  ${v.name} - ${v.address}, ${v.city}`);
    return `Las sedes del congreso son:\n\n${lines.join('\n')}\n\nPuedes ver la ubicación de cada sede en la pestaña "Sedes".`;
  }

  if (normalizedMsg.includes('bus') || normalizedMsg.includes('traslado') || normalizedMsg.includes('transporte')) {
    return 'Los buses oficiales salen desde el lobby del Hotel Dreams (Puerto Varas):\n\n  Lun 19: 06:30 → Teatro del Lago (Frutillar)\n  Mié 21: 06:30 → Duoc UC (Puerto Montt)\n  Vie 23: 17:00 → Llanquihue (Cena de Gala)\n\nRevisa la sección de traslados para más detalles.';
  }

  if (normalizedMsg.includes('hola') || normalizedMsg.includes('hello') || normalizedMsg.includes('hi')) {
    return '¡Hola! Soy el asistente del XXXV Congreso CONPEHT 2026. Puedo ayudarte con:\n\n  - Programa del congreso\n  - Información de sedes\n  - Horarios de buses\n  - Concursos y actividades\n  - Información general\n\n¿En qué puedo ayudarte?';
  }

  return 'No encontré información específica sobre eso. Intenta preguntar sobre:\n\n  - "¿Qué hay el lunes?"\n  - "¿Dónde es la Noche Panamericana?"\n  - "¿A qué hora sale el bus?"\n  - "¿Qué concursos hay para estudiantes?"\n\nO revisa las secciones de Programa y Sedes en la app.';
}

export function extractDayFromMessage(msg: string): number | null {
  if (msg.includes('lunes') || msg.includes('dia 1') || msg.includes('19')) return 1;
  if (msg.includes('martes') || msg.includes('dia 2') || msg.includes('20')) return 2;
  if (msg.includes('miercoles') || msg.includes('dia 3') || msg.includes('21')) return 3;
  if (msg.includes('jueves') || msg.includes('dia 4') || msg.includes('22')) return 4;
  if (msg.includes('viernes') || msg.includes('dia 5') || msg.includes('23')) return 5;
  if (msg.includes('hoy') || msg.includes('manana') || msg.includes('programa')) return null;
  return null;
}

export function createChatMessage(role: 'user' | 'assistant', content: string): ChatMessage {
  return {
    id: Date.now().toString() + Math.random().toString(36).substring(2, 6),
    role,
    content,
    timestamp: Date.now(),
  };
}
