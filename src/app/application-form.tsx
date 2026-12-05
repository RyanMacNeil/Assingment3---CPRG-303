import React from 'react';
import { View, Pressable, Text, Alert, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { ApplicationForm } from '../components/appForm';
import { useApplications } from '../context/ApplicationsContext';
import { ApplicationFormValues } from '../schemas/schema';

export default function ApplicationFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const { applications, addApplication, updateApplication, deleteApplication } =
    useApplications();

  // Find the existing application by id when editing
  const existingApplication = id
    ? applications.find((app) => app.id === id)
    : undefined;

  const goBackSafely = () => {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/');
  }
};

  const handleSave = async (data: ApplicationFormValues) => {
  if (existingApplication) {
    await updateApplication(existingApplication.id, data);
  } else {
    await addApplication(data);
  }
  goBackSafely();
};

  const handleDelete = () => {
  if (!existingApplication) return;

  Alert.alert('Delete application?', 'This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Delete',
      style: 'destructive',
      onPress: async () => {
        await deleteApplication(existingApplication.id);
        goBackSafely();
      },
    },
  ]);
};

  return (
    <View style={styles.screen}>
      {/* Dynamically set the header title for Add vs Edit */}
      <Stack.Screen
        options={{
          title: existingApplication ? 'Edit Application' : 'New Application',
        }}
      />

      <ApplicationForm
        initialData={existingApplication}
        onSubmit={handleSave}
        onDelete={existingApplication ? handleDelete : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FA' },
});