import { PropsWithChildren } from 'react';
import { NavLink } from 'react-router-dom';
import GroupsIcon from '@mui/icons-material/Groups';
import InventoryIcon from '@mui/icons-material/Inventory';
import CategoryIcon from '@mui/icons-material/Category';
import {
  UiBox,
  UiDivider,
  UiList,
  UiListItemButton,
  UiListItemIcon,
  UiListItemText,
  UiPaper,
  UiStack,
  UiTypography,
} from '@shared/ui';

const sidebarWidth = 248;

const navItems = [
  { to: '/clients', label: 'Клиенты', icon: <GroupsIcon /> },
  { to: '/pledges', label: 'Залоги', icon: <InventoryIcon /> },
  { to: '/catalog', label: 'Каталог', icon: <CategoryIcon /> },
];

export function AppShell({ children }: PropsWithChildren) {
  return (
    <UiBox sx={{ minHeight: '100vh', bgcolor: 'background.default', display: 'flex' }}>
      <UiPaper
        component="aside"
        sx={{
          width: sidebarWidth,
          minHeight: '100vh',
          borderTop: 0,
          borderBottom: 0,
          borderLeft: 0,
          borderRadius: 0,
          display: { xs: 'none', md: 'block' },
          position: 'sticky',
          top: 0,
        }}
      >
        <UiStack spacing={2} sx={{ p: 2 }}>
          <UiBox>
            <UiTypography variant="h6">Ломбард</UiTypography>
            <UiTypography variant="caption" color="text.secondary">
              Рабочее место
            </UiTypography>
          </UiBox>
          <UiDivider />
          <NavigationList />
        </UiStack>
      </UiPaper>

      <UiBox sx={{ flex: 1, minWidth: 0 }}>
        <UiPaper
          component="nav"
          sx={{
            display: { xs: 'block', md: 'none' },
            borderTop: 0,
            borderLeft: 0,
            borderRight: 0,
            borderRadius: 0,
          }}
        >
          <NavigationList horizontal />
        </UiPaper>
        <UiBox component="main" sx={{ p: { xs: 2, md: 3 } }}>
          {children}
        </UiBox>
      </UiBox>
    </UiBox>
  );
}

function NavigationList({ horizontal }: { horizontal?: boolean }) {
  return (
    <UiList
      disablePadding
      sx={{
        display: horizontal ? 'flex' : 'block',
        gap: horizontal ? 0.5 : 0,
        overflowX: horizontal ? 'auto' : 'visible',
      }}
    >
      {navItems.map((item) => (
        <UiListItemButton
          key={item.to}
          component={NavLink}
          to={item.to}
          sx={{
            borderRadius: 1,
            minHeight: 44,
            '&.active': {
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '& .MuiListItemIcon-root': {
                color: 'primary.contrastText',
              },
            },
          }}
        >
          <UiListItemIcon sx={{ minWidth: 36 }}>{item.icon}</UiListItemIcon>
          <UiListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 700 }} />
        </UiListItemButton>
      ))}
    </UiList>
  );
}
