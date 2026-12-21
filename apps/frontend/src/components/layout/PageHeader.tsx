import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Box, IconButton, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

type Props = {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  backTo?: string;
  backLabel?: string;
};

export function PageHeader({ title, subtitle, action, backTo, backLabel = 'Retour' }: Props) {
  return (
    <Stack spacing={1} sx={{ mb: { xs: 2, sm: 3 } }}>
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        spacing={2}
        columnGap={2}
      >
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ minWidth: 0, flex: 1 }}>
          {backTo ? (
            <IconButton
              component={RouterLink}
              to={backTo}
              edge="start"
              aria-label={backLabel}
              sx={{ flexShrink: 0 }}
            >
              <ArrowBackIcon />
            </IconButton>
          ) : null}
          <Typography variant="h4" component="h1" sx={{ minWidth: 0 }}>
            {title}
          </Typography>
        </Stack>
        {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
      </Stack>
      {subtitle ? (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      ) : null}
    </Stack>
  );
}
