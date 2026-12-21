import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ChecklistIcon from '@mui/icons-material/Checklist';
import {
  Card,
  CardActionArea,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';

const ENTRIES = [
  {
    to: '/options/profile',
    label: 'Mon profil',
    description: 'Nom, prénom, date de naissance et sexe',
    icon: <PersonOutlineIcon />,
  },
  {
    to: '/options/daily-form',
    label: 'Formulaire quotidien',
    description: 'Choisir les informations à suivre chaque jour',
    icon: <ChecklistIcon />,
  },
] as const;

export function OptionsPage() {
  return (
    <AppLayout title="Options" subtitle="Gère ton profil et ton suivi quotidien">
      <Stack spacing={1.5}>
        {ENTRIES.map((entry) => (
          <Card key={entry.to} variant="outlined">
            <CardActionArea component={RouterLink} to={entry.to}>
              <List disablePadding>
                <ListItem secondaryAction={<ChevronRightIcon color="action" />}>
                  <ListItemIcon sx={{ minWidth: 40 }}>{entry.icon}</ListItemIcon>
                  <ListItemText
                    primary={entry.label}
                    secondary={entry.description}
                    primaryTypographyProps={{ fontWeight: 600 }}
                  />
                </ListItem>
              </List>
            </CardActionArea>
          </Card>
        ))}
      </Stack>
    </AppLayout>
  );
}
