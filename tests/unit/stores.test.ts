import { useAuthStore } from '@/stores/useAuthStore';

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      isOnboarded: false,
      userRole: null,
      userId: null,
    });
  });

  it('inicia con estado por defecto', () => {
    const state = useAuthStore.getState();
    expect(state.isOnboarded).toBe(false);
    expect(state.userRole).toBeNull();
    expect(state.userId).toBeNull();
  });

  it('setOnboarded cambia el estado', () => {
    useAuthStore.getState().setOnboarded(true);
    expect(useAuthStore.getState().isOnboarded).toBe(true);
  });

  it('setUserRole asigna rol', () => {
    useAuthStore.getState().setUserRole('estudiante');
    expect(useAuthStore.getState().userRole).toBe('estudiante');
  });

  it('setUserRole puede cambiar entre roles', () => {
    useAuthStore.getState().setUserRole('estudiante');
    useAuthStore.getState().setUserRole('docente');
    expect(useAuthStore.getState().userRole).toBe('docente');
  });

  it('setUserId asigna ID', () => {
    useAuthStore.getState().setUserId('user-123');
    expect(useAuthStore.getState().userId).toBe('user-123');
  });
});
