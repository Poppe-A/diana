import {
  Alert,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { AppLayout } from '../../components/layout/AppLayout';
import { useAppDispatch, useAppSelector } from '../../hooks';
import { setUser } from '../../store/authSlice';
import { updateProfile } from './api';
import { SEX_LABELS, USER_SEX_VALUES, type UserSex } from './types';

type ProfileFormValues = {
  firstName: string;
  lastName: string;
  birthDate: string;
  sex: UserSex;
};

export function ProfilePage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty },
  } = useForm<ProfileFormValues>({
    defaultValues: {
      firstName: '',
      lastName: '',
      birthDate: '',
      sex: 'unspecified',
    },
  });

  useEffect(() => {
    if (!user) return;
    reset({
      firstName: user.profile.firstName ?? '',
      lastName: user.profile.lastName ?? '',
      birthDate: user.profile.birthDate ?? '',
      sex: user.profile.sex,
    });
  }, [user, reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    setError(null);
    setSuccess(false);
    try {
      const updated = await updateProfile({
        firstName: values.firstName.trim() || null,
        lastName: values.lastName.trim() || null,
        birthDate: values.birthDate || null,
        sex: values.sex,
      });
      dispatch(setUser(updated));
      reset({
        firstName: updated.profile.firstName ?? '',
        lastName: updated.profile.lastName ?? '',
        birthDate: updated.profile.birthDate ?? '',
        sex: updated.profile.sex,
      });
      setSuccess(true);
    } catch {
      setError('Impossible d’enregistrer le profil pour le moment.');
    }
  };

  return (
    <AppLayout
      title="Mon profil"
      subtitle="Tes informations personnelles"
      backTo="/options"
      backLabel="Retour aux options"
    >
      <Card variant="outlined" component="form" onSubmit={handleSubmit(onSubmit)}>
        <CardContent>
          <Stack spacing={2.5}>
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Nom" autoComplete="family-name" fullWidth />
              )}
            />
            <Controller
              name="firstName"
              control={control}
              render={({ field }) => (
                <TextField {...field} label="Prénom" autoComplete="given-name" fullWidth />
              )}
            />
            <Controller
              name="birthDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Date de naissance"
                  type="date"
                  fullWidth
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              )}
            />
            <Controller
              name="sex"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth>
                  <InputLabel id="profile-sex-label">Sexe</InputLabel>
                  <Select {...field} labelId="profile-sex-label" label="Sexe">
                    {USER_SEX_VALUES.map((value) => (
                      <MenuItem key={value} value={value}>
                        {SEX_LABELS[value]}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />

            {error && <Alert severity="error">{error}</Alert>}
            {success && <Alert severity="success">Profil enregistré.</Alert>}

            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={isSubmitting || !isDirty}
            >
              Enregistrer
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </AppLayout>
  );
}
