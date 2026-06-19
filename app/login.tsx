import { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, Pressable, ScrollView,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Mail, Lock, User, Eye, EyeOff, ArrowRight,
  GraduationCap, BookOpen, Briefcase, CheckCircle2, X,
} from 'lucide-react-native';
import { COLORS, CONGRESS } from '@/lib/constants';
import { useAuthStore } from '@/stores/useAuthStore';
import type { UserRole } from '@/types';

const ROLES: { role: UserRole; label: string; icon: React.ElementType }[] = [
  { role: 'estudiante', label: 'Estudiante', icon: GraduationCap },
  { role: 'docente', label: 'Docente', icon: BookOpen },
  { role: 'directivo', label: 'Directivo', icon: Briefcase },
];

/** Traduce errores comunes de Supabase a mensajes claros. */
function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login')) return 'Email o contraseña incorrectos.';
  if (m.includes('already registered') || m.includes('already exists')) return 'Ese email ya está registrado. Inicia sesión.';
  if (m.includes('password')) return 'La contraseña debe tener al menos 6 caracteres.';
  if (m.includes('email')) return 'Revisa el formato del email.';
  if (m.includes('backend')) return 'El servidor no está disponible ahora.';
  return 'Algo salió mal. Inténtalo de nuevo.';
}

export default function LoginScreen() {
  const router = useRouter();
  const { login, register } = useAuthStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<UserRole>('estudiante');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isRegister = mode === 'register';
  const canSubmit =
    email.includes('@') && password.length >= 6 && (!isRegister || fullName.trim().length > 1);

  async function handleSubmit() {
    if (!canSubmit || loading) return;
    setLoading(true);
    setError(null);
    try {
      if (isRegister) {
        const { needsApproval } = await register(email, password, { full_name: fullName.trim(), role });
        if (needsApproval) {
          setPending(true);
          return;
        }
      } else {
        await login(email, password);
      }
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(friendlyError(e?.message ?? ''));
    } finally {
      setLoading(false);
    }
  }

  // Pantalla de "cuenta creada, pendiente de aprobación"
  if (pending) {
    return (
      <View style={styles.pendingContainer}>
        <View style={styles.pendingIcon}>
          <CheckCircle2 size={48} color={COLORS.secondary} />
        </View>
        <Text style={styles.pendingTitle}>¡Cuenta creada!</Text>
        <Text style={styles.pendingText}>
          Tu registro quedó pendiente de validación por el equipo organizador.
          Mientras tanto puedes explorar el programa, las sedes y la información del congreso.
        </Text>
        <Pressable style={styles.primaryButton} onPress={() => router.replace('/(tabs)')}>
          <Text style={styles.primaryButtonText}>Explorar el congreso</Text>
          <ArrowRight size={18} color="#FFF" />
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Hero de marca */}
        <View style={styles.hero}>
          <Pressable style={styles.closeButton} onPress={() => router.replace('/(tabs)')} hitSlop={10}>
            <X size={22} color="#FFFFFFCC" />
          </Pressable>
          <Text style={styles.heroEyebrow}>{CONGRESS.shortName}</Text>
          <Text style={styles.heroTitle}>
            {isRegister ? 'Crea tu cuenta' : 'Bienvenido de vuelta'}
          </Text>
          <Text style={styles.heroSubtitle}>
            {isRegister
              ? 'Accede a tu agenda, alertas y mapa personalizado'
              : 'Inicia sesión para tu experiencia personalizada'}
          </Text>
        </View>

        <View style={styles.card}>
          {/* Toggle login / registro */}
          <View style={styles.segment}>
            {(['login', 'register'] as const).map((m) => (
              <Pressable
                key={m}
                style={[styles.segmentItem, mode === m && styles.segmentItemActive]}
                onPress={() => { setMode(m); setError(null); }}
              >
                <Text style={[styles.segmentText, mode === m && styles.segmentTextActive]}>
                  {m === 'login' ? 'Iniciar sesión' : 'Crear cuenta'}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Nombre (solo registro) */}
          {isRegister && (
            <Field icon={User}>
              <TextInput
                style={styles.input}
                placeholder="Nombre completo"
                placeholderTextColor={COLORS.textMuted}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
              />
            </Field>
          )}

          <Field icon={Mail}>
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          </Field>

          <Field icon={Lock}>
            <TextInput
              style={styles.input}
              placeholder="Contraseña"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <Pressable onPress={() => setShowPassword((s) => !s)} hitSlop={8}>
              {showPassword
                ? <EyeOff size={18} color={COLORS.textLight} />
                : <Eye size={18} color={COLORS.textLight} />}
            </Pressable>
          </Field>

          {/* Rol (solo registro) */}
          {isRegister && (
            <>
              <Text style={styles.roleHint}>Tu perfil</Text>
              <View style={styles.roleRow}>
                {ROLES.map(({ role: r, label, icon: Icon }) => {
                  const active = role === r;
                  return (
                    <Pressable
                      key={r}
                      style={[styles.roleChip, active && styles.roleChipActive]}
                      onPress={() => setRole(r)}
                    >
                      <Icon size={18} color={active ? COLORS.primary : COLORS.textLight} />
                      <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                        {label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            style={[styles.primaryButton, !canSubmit && styles.primaryButtonDisabled]}
            onPress={handleSubmit}
            disabled={!canSubmit || loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.primaryButtonText}>
                  {isRegister ? 'Crear cuenta' : 'Entrar'}
                </Text>
                <ArrowRight size={18} color="#FFF" />
              </>
            )}
          </Pressable>

          <Pressable onPress={() => router.replace('/(tabs)')} style={styles.skip}>
            <Text style={styles.skipText}>Continuar sin cuenta</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Input con ícono a la izquierda, estilo tarjeta. */
function Field({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Icon size={18} color={COLORS.textLight} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.primary },
  scroll: { flexGrow: 1, backgroundColor: COLORS.background },

  hero: {
    backgroundColor: COLORS.primary,
    paddingTop: 64,
    paddingBottom: 36,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  closeButton: { position: 'absolute', top: 52, right: 20, padding: 4 },
  heroEyebrow: {
    color: COLORS.accent,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '800' },
  heroSubtitle: { color: '#FFFFFFCC', fontSize: 14, marginTop: 6, lineHeight: 20 },

  card: {
    backgroundColor: COLORS.surface,
    margin: 16,
    marginTop: -20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },

  segment: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  segmentItem: { flex: 1, paddingVertical: 9, borderRadius: 9, alignItems: 'center' },
  segmentItemActive: {
    backgroundColor: COLORS.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
  },
  segmentText: { fontSize: 14, fontWeight: '600', color: COLORS.textLight },
  segmentTextActive: { color: COLORS.primary },

  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 12,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: COLORS.text },

  roleHint: { fontSize: 13, color: COLORS.textLight, fontWeight: '600', marginTop: 4, marginBottom: 8 },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  roleChip: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  roleChipActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '0C' },
  roleChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textLight },
  roleChipTextActive: { color: COLORS.primary },

  error: {
    color: COLORS.error,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 4,
    marginBottom: 8,
    textAlign: 'center',
  },

  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    paddingVertical: 16,
    marginTop: 8,
  },
  primaryButtonDisabled: { opacity: 0.45 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },

  skip: { alignItems: 'center', paddingVertical: 14 },
  skipText: { color: COLORS.textLight, fontSize: 14, fontWeight: '500' },

  // Pantalla pendiente de aprobación
  pendingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  pendingIcon: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.secondary + '14',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  pendingTitle: { fontSize: 24, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  pendingText: {
    fontSize: 15,
    color: COLORS.textLight,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 32,
  },
});
