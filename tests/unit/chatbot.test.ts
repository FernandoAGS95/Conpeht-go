import { extractDayFromMessage, createChatMessage } from '@/lib/chatbot';

describe('extractDayFromMessage', () => {
  it('extrae día 1 de "lunes"', () => {
    expect(extractDayFromMessage('que hay el lunes')).toBe(1);
  });

  it('extrae día 2 de "martes"', () => {
    expect(extractDayFromMessage('programa del martes')).toBe(2);
  });

  it('extrae día 3 de "miercoles"', () => {
    expect(extractDayFromMessage('miercoles que hay')).toBe(3);
  });

  it('extrae día 4 de "jueves"', () => {
    expect(extractDayFromMessage('actividades del jueves')).toBe(4);
  });

  it('extrae día 5 de "viernes"', () => {
    expect(extractDayFromMessage('viernes que pasa')).toBe(5);
  });

  it('extrae día de "dia 1"', () => {
    expect(extractDayFromMessage('que hay el dia 1')).toBe(1);
  });

  it('extrae día de fecha "19"', () => {
    expect(extractDayFromMessage('que pasa el 19')).toBe(1);
  });

  it('extrae día de fecha "21"', () => {
    expect(extractDayFromMessage('actividades el 21')).toBe(3);
  });

  it('retorna null para mensajes sin día', () => {
    expect(extractDayFromMessage('hola como estas')).toBeNull();
  });

  it('retorna null para "hoy"', () => {
    expect(extractDayFromMessage('que hay hoy')).toBeNull();
  });

  it('retorna null para "programa" genérico', () => {
    expect(extractDayFromMessage('muestrame el programa')).toBeNull();
  });
});

describe('createChatMessage', () => {
  it('crea mensaje de usuario con rol correcto', () => {
    const msg = createChatMessage('user', 'hola');
    expect(msg.role).toBe('user');
    expect(msg.content).toBe('hola');
    expect(msg.id).toBeDefined();
    expect(msg.timestamp).toBeGreaterThan(0);
  });

  it('crea mensaje de assistant', () => {
    const msg = createChatMessage('assistant', 'respuesta');
    expect(msg.role).toBe('assistant');
    expect(msg.content).toBe('respuesta');
  });

  it('genera IDs únicos', () => {
    const msg1 = createChatMessage('user', 'a');
    const msg2 = createChatMessage('user', 'b');
    expect(msg1.id).not.toBe(msg2.id);
  });
});
