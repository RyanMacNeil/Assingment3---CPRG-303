import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useApplications, JobApplication } from '../context/ApplicationsContext';
import { STATUS_COLORS, ApplicationStatus } from '../constants/statusColors';

const FILTER_OPTIONS = ['All', 'Applied', 'Interview', 'Offer', 'Rejected'] as const;
type FilterOption = (typeof FILTER_OPTIONS)[number];

export default function HomeScreen() {
  const router = useRouter();
  const { applications, isLoading } = useApplications();
  const [selectedFilter, setSelectedFilter] = useState<FilterOption>('All');

  // 1. Summary counts calculated from the full list
  const summary = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      Applied: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    };

    for (const app of applications) {
      counts[app.status] += 1;
    }

    return {
      total: applications.length,
      ...counts,
    };
  }, [applications]);

  // 2. Filtered & sorted list (newest dateApplied first)
  const displayedApplications = useMemo(() => {
    const filtered =
      selectedFilter === 'All'
        ? applications
        : applications.filter((app) => app.status === selectedFilter);

    return [...filtered].sort((a, b) =>
      b.dateApplied.localeCompare(a.dateApplied)
    );
  }, [applications, selectedFilter]);

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#1967D2" />
      </View>
    );
  }

  const renderItem = ({ item }: { item: JobApplication }) => {
    const colors = STATUS_COLORS[item.status];

    return (
      <Pressable
        style={styles.card}
        onPress={() =>
          router.push({
            pathname: '/application-form',
            params: { id: item.id },
          })
        }
      >
        <View style={styles.cardHeader}>
          <Text style={styles.company} numberOfLines={1}>
            {item.company}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statusBadgeText, { color: colors.text }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={styles.jobTitle}>{item.jobTitle}</Text>
        <Text style={styles.dateApplied}>Applied: {item.dateApplied}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      {/* Summary Section */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTotal}>Total Applications: {summary.total}</Text>
        <View style={styles.summaryRow}>
          {(['Applied', 'Interview', 'Offer', 'Rejected'] as ApplicationStatus[]).map(
            (status) => {
              const colors = STATUS_COLORS[status];
              return (
                <View
                  key={status}
                  style={[styles.summaryBox, { backgroundColor: colors.bg }]}
                >
                  <Text style={[styles.summaryCount, { color: colors.text }]}>
                    {summary[status]}
                  </Text>
                  <Text style={[styles.summaryLabel, { color: colors.text }]}>
                    {status}
                  </Text>
                </View>
              );
            }
          )}
        </View>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterRow}>
        {FILTER_OPTIONS.map((filter) => {
          const isSelected = selectedFilter === filter;
          const statusColor =
            filter !== 'All' ? STATUS_COLORS[filter] : null;

          return (
            <Pressable
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[
                styles.filterChip,
                isSelected && {
                  backgroundColor: statusColor ? statusColor.border : '#202124',
                  borderColor: statusColor ? statusColor.border : '#202124',
                },
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  isSelected && styles.filterTextSelected,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Applications List or Helpful Empty State */}
      <FlatList
        data={displayedApplications}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={
          displayedApplications.length === 0 ? styles.emptyContainer : styles.listContent
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>
              {applications.length === 0
                ? 'No job applications yet'
                : `No "${selectedFilter}" applications`}
            </Text>
            <Text style={styles.emptySubtitle}>
              {applications.length === 0
                ? 'Tap "+ Add Application" below to log your first job application.'
                : 'Try selecting another status filter or add a new application.'}
            </Text>
          </View>
        }
      />

      {/* Add New Application Button */}
      <Pressable
        style={styles.addButton}
        onPress={() => router.push('/application-form')}
      >
        <Text style={styles.addButtonText}>+ Add Application</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA', padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Summary
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  summaryTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: '#202124',
    marginBottom: 10,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  summaryBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 8,
  },
  summaryCount: { fontSize: 18, fontWeight: '700' },
  summaryLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },

  // Filters
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DADCE0',
  },
  filterText: { fontSize: 13, fontWeight: '600', color: '#3C4043' },
  filterTextSelected: { color: '#FFFFFF' },

  // List & Cards
  listContent: { paddingBottom: 80 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  company: { fontSize: 17, fontWeight: '700', color: '#202124', flex: 1 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusBadgeText: { fontSize: 12, fontWeight: '700' },
  jobTitle: { fontSize: 15, color: '#3C4043', marginTop: 4 },
  dateApplied: { fontSize: 13, color: '#5F6368', marginTop: 6 },

  // Empty State
  emptyContainer: { flexGrow: 1, justifyContent: 'center', paddingBottom: 80 },
  emptyBox: { alignItems: 'center', paddingHorizontal: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: '#202124', marginBottom: 6 },
  emptySubtitle: { fontSize: 14, color: '#5F6368', textAlign: 'center', lineHeight: 20 },

  // Add Button
  addButton: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: '#1967D2',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
