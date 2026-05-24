import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { GraduationCap, BookOpen, Briefcase } from 'lucide-react-native';
import { COLORS } from '@/lib/constants';
import { useAuthStore } from '@/stores/useAuthStore';
import type { UserRole } from '@/types';

const ROLES: { role: UserRole; label: string; description: string; icon: React.ElementType }[] = [
  { role: 'estudiante', label: 'Estudiante', description: 'Concursos, foros, certificaciones', icon: GraduationCap },
  { role: 'docente', label: 'Docente', description: 'Conferencias, talleres, investigación', icon: BookOpen },
  { role: 'directivo', label: 'Directivo', description: 'Asambleas, protocolos, redes', icon: Briefcase },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { setUserRole, setOnboarded } = useAuthStore();

  const handleSelectRole = (role: UserRole) => {
    setUserRole(role);
    setOnboarded(true);
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.welcome}>Bienvenido al</Text>
        <Text style={styles.title}>XXXV Congreso{'\n'}CONPEHT 2026</Text>
        <Text style={styles.subtitle}>Región de Los Lagos, Chile</Text>
      </View>

      <View style={styles.roleSection}>
        <Text style={styles.question}>¿Cuál es tu perfil?</Text>
        <Text style={styles.hint}>
          Esto personaliza tu agenda y las actividades que ves
        </Text>

        <View style={styles.roles}>
          {ROLES.map(({ role, label, description, icon: Icon }) => (
            <Pressable
              key={role}
              style={({ pressed }) => [styles.roleCard, pressed && styles.roleCardPressed]}
              onPress={() => handleSelectRole(role)}
            >
              <View style={styles.iconContainer}>
                <Icon size={28} color={COLORS.primary} />
              </View>
              <View style={styles.roleText}>
                <Text style={styles.roleLabel}>{label}</Text>
                <Text style={styles.roleDesc}>{description}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      <Text style={styles.footer}>
        Puedes cambiar esto después en tu perfil
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  welcome: {
    fontSize: 16,
    color: COLORS.textLight,
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.secondary,
    marginTop: 8,
    fontWeight: '500',
  },
  roleSection: {
    marginBottom: 32,
  },
  question: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  hint: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: 20,
  },
  roles: {
    gap: 12,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleCardPressed: {
    backgroundColor: COLORS.primary + '08',
    borderColor: COLORS.primary,
    transform: [{ scale: 0.98 }],
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  roleText: {
    flex: 1,
  },
  roleLabel: {
    fontSize: 17,
    fontWeight: '600',
    color: COLORS.text,
  },
  roleDesc: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: COLORS.textMuted,
  },
});
