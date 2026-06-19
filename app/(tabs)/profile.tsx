import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import {
  User, GraduationCap, BookOpen, Briefcase, Star, Bell, Settings, Info,
  LogIn, LogOut, ShieldCheck, Clock, ArrowRight,
} from 'lucide-react-native';
import { COLORS, CONGRESS } from '@/lib/constants';
import { useAuthStore } from '@/stores/useAuthStore';
import { useAgendaStore } from '@/stores/useAgendaStore';
import { getAllActivities } from '@/lib/database';
import { ActivityCard } from '@/components/activities/ActivityCard';
import type { Activity, UserRole } from '@/types';

const ROLE_CONFIG: Record<UserRole, { icon: React.ElementType; label: string; color: string }> = {
  estudiante: { icon: GraduationCap, label: 'Estudiante', color: COLORS.primary },
  docente: { icon: BookOpen, label: 'Docente', color: COLORS.secondary },
  directivo: { icon: Briefcase, label: 'Directivo', color: COLORS.venues.puertoVaras },
  organizador: { icon: Settings, label: 'Organizador', color: COLORS.accent },
};

export default function ProfileScreen() {
  const router = useRouter();
  const { userRole, setUserRole, isLoggedIn, isApproved, profile, logout } = useAuthStore();
  const { agendaIds, loadAgenda } = useAgendaStore();
  const loggedIn = isLoggedIn();
  const approved = isApproved();
  const [agendaActivities, setAgendaActivities] = useState<Activity[]>([]);
  const [showRolePicker, setShowRolePicker] = useState(false);

  useEffect(() => {
    loadAgenda();
  }, []);

  useEffect(() => {
    loadAgendaActivities();
  }, [agendaIds]);

  async function loadAgendaActivities() {
    if (agendaIds.length === 0) {
      setAgendaActivities([]);
      return;
    }
    const all = await getAllActivities();
    setAgendaActivities(all.filter(a => agendaIds.includes(a.id)));
  }

  const roleConfig = userRole ? ROLE_CONFIG[userRole] : null;
  const RoleIcon = roleConfig?.icon || User;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.profileCard}>
        <View style={[styles.avatarLarge, { backgroundColor: (roleConfig?.color || COLORS.primary) + '15' }]}>
          <RoleIcon size={36} color={roleConfig?.color || COLORS.primary} />
        </View>
        <Text style={styles.roleName}>{roleConfig?.label || 'Asistente'}</Text>
        <Text style={styles.congressName}>{CONGRESS.shortName}</Text>

        <Pressable
          style={styles.changeRoleButton}
          onPress={() => setShowRolePicker(!showRolePicker)}
        >
          <Text style={styles.changeRoleText}>Cambiar perfil</Text>
        </Pressable>

        {showRolePicker && (
          <View style={styles.rolePicker}>
            {(Object.keys(ROLE_CONFIG) as UserRole[])
              .filter(r => r !== 'organizador')
              .map(role => {
                const config = ROLE_CONFIG[role];
                const Icon = config.icon;
                const isSelected = role === userRole;
                return (
                  <Pressable
                    key={role}
                    style={[styles.roleOption, isSelected && styles.roleOptionSelected]}
                    onPress={() => { setUserRole(role); setShowRolePicker(false); }}
                  >
                    <Icon size={20} color={isSelected ? '#FFF' : config.color} />
                    <Text style={[styles.roleOptionText, isSelected && { color: '#FFF' }]}>
                      {config.label}
                    </Text>
                  </Pressable>
                );
              })}
          </View>
        )}
      </View>

      {/* Cuenta */}
      {!loggedIn ? (
        <Pressable style={styles.authPrompt} onPress={() => router.push('/login' as any)}>
          <View style={styles.authIcon}>
            <LogIn size={22} color={COLORS.primary} />
          </View>
          <View style={styles.authPromptText}>
            <Text style={styles.authPromptTitle}>Inicia sesión</Text>
            <Text style={styles.authPromptSub}>Agenda, alertas y mapa personalizado</Text>
          </View>
          <ArrowRight size={20} color={COLORS.textLight} />
        </Pressable>
      ) : (
        <View style={styles.accountCard}>
          <View style={styles.accountRow}>
            <View style={styles.authIcon}>
              <User size={22} color={COLORS.primary} />
            </View>
            <View style={styles.authPromptText}>
              <Text style={styles.authPromptTitle}>{profile?.full_name ?? 'Mi cuenta'}</Text>
              <Text style={styles.authPromptSub}>{profile?.email ?? ''}</Text>
            </View>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: (approved ? COLORS.success : COLORS.warning) + '14' }]}>
            {approved
              ? <ShieldCheck size={15} color={COLORS.success} />
              : <Clock size={15} color={COLORS.warning} />}
            <Text style={[styles.statusText, { color: approved ? COLORS.success : COLORS.warning }]}>
              {approved ? 'Cuenta validada' : 'Pendiente de validación por el organizador'}
            </Text>
          </View>

          <Pressable style={styles.logoutButton} onPress={logout}>
            <LogOut size={16} color={COLORS.error} />
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Star size={18} color={COLORS.accent} />
          <Text style={styles.sectionTitle}>Mi Agenda ({agendaActivities.length})</Text>
        </View>

        {agendaActivities.length > 0 ? (
          agendaActivities.map(activity => (
            <ActivityCard key={activity.id} activity={activity} />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Star size={32} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Tu agenda está vacía</Text>
            <Text style={styles.emptyText}>
              Marca actividades con la estrella para agregarlas a tu agenda personal
            </Text>
          </View>
        )}
      </View>

      <View style={styles.infoSection}>
        <View style={styles.infoRow}>
          <Info size={16} color={COLORS.textLight} />
          <Text style={styles.infoText}>
            {CONGRESS.name} - {CONGRESS.theme}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Bell size={16} color={COLORS.textLight} />
          <Text style={styles.infoText}>
            Notificaciones activadas
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  profileCard: {
    backgroundColor: COLORS.surface,
    margin: 16,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  roleName: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },
  congressName: {
    fontSize: 13,
    color: COLORS.textLight,
    marginTop: 2,
  },
  changeRoleButton: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '10',
  },
  changeRoleText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  rolePicker: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  roleOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  roleOptionText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.text,
  },
  authPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '22',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  authIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '12',
    alignItems: 'center',
    justifyContent: 'center',
  },
  authPromptText: { flex: 1 },
  authPromptTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  authPromptSub: { fontSize: 13, color: COLORS.textLight, marginTop: 2 },
  accountCard: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  accountRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  statusText: { fontSize: 13, fontWeight: '600', flex: 1 },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.error + '33',
  },
  logoutText: { fontSize: 14, fontWeight: '600', color: COLORS.error },
  section: {
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    marginHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 12,
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textLight,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  infoSection: {
    margin: 16,
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoText: {
    fontSize: 13,
    color: COLORS.textLight,
    flex: 1,
  },
});
