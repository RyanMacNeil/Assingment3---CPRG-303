import React, { useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { applicationSchema, ApplicationFormValues } from '../schemas/schema';
import { STATUS_COLORS } from '../constants/statusColors';

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'] as const;

const getTodayString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
};

interface ApplicationFormProps {
  initialData?: Partial<ApplicationFormValues>;
  onSubmit: (data: ApplicationFormValues) => void;
  onDelete?: () => void;
}

export function ApplicationForm({
  initialData,
  onSubmit,
  onDelete,
}: ApplicationFormProps) {
  const isEditing = Boolean(initialData);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      company: '',
      jobTitle: '',
      location: '',
      dateApplied: getTodayString(),
      status: 'Applied',
      salaryMin: '',
      salaryMax: '',
      interviewDate: '',
      offerAmount: '',
      contactEmail: '',
      notes: '',
      ...initialData,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        company: '',
        jobTitle: '',
        location: '',
        dateApplied: getTodayString(),
        status: 'Applied',
        salaryMin: '',
        salaryMax: '',
        interviewDate: '',
        offerAmount: '',
        contactEmail: '',
        notes: '',
        ...initialData,
      });
    }
  }, [initialData, reset]);

  const selectedStatus = watch('status');
  const notesValue = watch('notes') || '';

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>
          {isEditing ? 'Edit Application' : 'Add Job Application'}
        </Text>

        {/* Company */}
        <Text style={styles.label}>Company *</Text>
        <Controller
          control={control}
          name="company"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.company && styles.inputError]}
              placeholder="e.g., Acme Corp"
              accessibilityLabel="Company name"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.company && <Text style={styles.errorText}>{errors.company.message}</Text>}

        {/* Job Title */}
        <Text style={styles.label}>Job Title *</Text>
        <Controller
          control={control}
          name="jobTitle"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.jobTitle && styles.inputError]}
              placeholder="e.g., Software Developer"
              accessibilityLabel="Job title"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.jobTitle && <Text style={styles.errorText}>{errors.jobTitle.message}</Text>}

        {/* Location */}
        <Text style={styles.label}>Location *</Text>
        <Controller
          control={control}
          name="location"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.location && styles.inputError]}
              placeholder='City name or "Remote"'
              accessibilityLabel="Location"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.location && <Text style={styles.errorText}>{errors.location.message}</Text>}

        {/* Date Applied */}
        <Text style={styles.label}>Date Applied (YYYY-MM-DD) *</Text>
        <Controller
          control={control}
          name="dateApplied"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.dateApplied && styles.inputError]}
              placeholder="YYYY-MM-DD"
              accessibilityLabel="Date applied"
              maxLength={10}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.dateApplied && <Text style={styles.errorText}>{errors.dateApplied.message}</Text>}

        {/* Status */}
        <Text style={styles.label}>Status *</Text>
        <Controller
          control={control}
          name="status"
          render={({ field }) => (
            <View style={styles.statusRow}>
              {STATUSES.map((s) => {
                const isSelected = field.value === s;
                const colors = STATUS_COLORS[s];
                return (
                  <Pressable
                    key={s}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`Status ${s}`}
                    style={[
                      styles.statusChip,
                      isSelected && {
                        backgroundColor: colors.bg,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => {
                      field.onChange(s);
                      // Clear offerAmount automatically when switching away from Offer
                      if (s !== 'Offer') {
                        setValue('offerAmount', '', { shouldValidate: true });
                      }
                    }}
                  >
                    <Text
                      style={
                        isSelected
                          ? [styles.selected, { color: colors.text }]
                          : styles.option
                      }
                    >
                      {s}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        />
        {errors.status && <Text style={styles.errorText}>{errors.status.message}</Text>}

        {/* Interview Date — shown only when Status is Interview */}
        {selectedStatus === 'Interview' && (
          <View>
            <Text style={styles.label}>Interview Date (YYYY-MM-DD) *</Text>
            <Controller
              control={control}
              name="interviewDate"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.interviewDate && styles.inputError]}
                  placeholder="YYYY-MM-DD"
                  accessibilityLabel="Interview date"
                  maxLength={10}
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.interviewDate && (
              <Text style={styles.errorText}>{errors.interviewDate.message}</Text>
            )}
          </View>
        )}

        {/* Offer Amount — shown only when Status is Offer */}
        {selectedStatus === 'Offer' && (
          <View>
            <Text style={styles.label}>Offer Amount *</Text>
            <Controller
              control={control}
              name="offerAmount"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.offerAmount && styles.inputError]}
                  placeholder="e.g., 88000"
                  accessibilityLabel="Offer amount"
                  keyboardType="number-pad"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.offerAmount && (
              <Text style={styles.errorText}>{errors.offerAmount.message}</Text>
            )}
          </View>
        )}

        {/* Salary Min & Max */}
        <View style={styles.row}>
          <View style={styles.halfCol}>
            <Text style={styles.label}>Salary Min</Text>
            <Controller
              control={control}
              name="salaryMin"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.salaryMin && styles.inputError]}
                  placeholder="e.g., 75000"
                  accessibilityLabel="Minimum salary"
                  keyboardType="number-pad"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.salaryMin && <Text style={styles.errorText}>{errors.salaryMin.message}</Text>}
          </View>

          <View style={styles.halfCol}>
            <Text style={styles.label}>Salary Max</Text>
            <Controller
              control={control}
              name="salaryMax"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextInput
                  style={[styles.input, errors.salaryMax && styles.inputError]}
                  placeholder="e.g., 95000"
                  accessibilityLabel="Maximum salary"
                  keyboardType="number-pad"
                  onBlur={onBlur}
                  onChangeText={onChange}
                  value={value}
                />
              )}
            />
            {errors.salaryMax && (
              <Text style={styles.errorText}>{errors.salaryMax.message}</Text>
            )}
          </View>
        </View>

        {/* Contact Email */}
        <Text style={styles.label}>Contact Email</Text>
        <Controller
          control={control}
          name="contactEmail"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, errors.contactEmail && styles.inputError]}
              placeholder="recruiter@company.com"
              accessibilityLabel="Contact email"
              keyboardType="email-address"
              autoCapitalize="none"
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.contactEmail && (
          <Text style={styles.errorText}>{errors.contactEmail.message}</Text>
        )}

        {/* Notes */}
        <Text style={styles.label}>Notes ({notesValue.length}/500)</Text>
        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              style={[styles.input, styles.textArea, errors.notes && styles.inputError]}
              placeholder="Add any extra details..."
              accessibilityLabel="Application notes"
              multiline
              numberOfLines={4}
              onBlur={onBlur}
              onChangeText={onChange}
              value={value}
            />
          )}
        />
        {errors.notes && (
          <Text style={styles.errorText}>{errors.notes.message}</Text>
        )}

        {/* Save Button */}
        <Pressable
          style={styles.submitButton}
          accessibilityRole="button"
          onPress={() => handleSubmit(onSubmit)()}
        >
          <Text style={styles.submitText}>
            {isEditing ? 'Save Changes' : 'Add Application'}
          </Text>
        </Pressable>

        {/* Delete Button (only visible when editing) */}
        {isEditing && onDelete && (
          <Pressable
            style={styles.deleteButton}
            accessibilityRole="button"
            onPress={onDelete}
          >
            <Text style={styles.deleteText}>Delete Application</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { padding: 16, paddingBottom: 48 },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 16, color: '#202124' },
  label: { fontSize: 14, fontWeight: '600', marginTop: 12, marginBottom: 4, color: '#202124' },
  input: {
    borderWidth: 1.5,
    borderColor: '#DADCE0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#202124',
    backgroundColor: '#FFFFFF',
  },
  inputError: {
    borderColor: '#C5221F',
    backgroundColor: '#FFF8F7',
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  errorText: { color: '#C5221F', fontSize: 13, fontWeight: '500', marginTop: 4 },
  row: { flexDirection: 'row', gap: 12 },
  halfCol: { flex: 1 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  statusChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#DADCE0',
    backgroundColor: '#FFFFFF',
  },
  option: { color: '#3C4043', fontWeight: '500' },
  selected: { fontWeight: '700' },
  submitButton: {
    marginTop: 24,
    backgroundColor: '#1967D2',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  deleteButton: {
    marginTop: 12,
    backgroundColor: '#FCE8E6',
    borderWidth: 1.5,
    borderColor: '#C5221F',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteText: { color: '#C5221F', fontSize: 16, fontWeight: '700' },
});
