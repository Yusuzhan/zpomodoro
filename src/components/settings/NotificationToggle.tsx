import { useState } from 'react';
import { Bell, BellOff } from 'lucide-react';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { useNotification } from '@/hooks/useNotification';
import { useI18n } from '@/i18n/useI18n';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export function NotificationToggle() {
  const { t } = useI18n();
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const { requestPermission } = useNotification();
  const [permissionDenied, setPermissionDenied] = useState(false);

  const handleToggle = async () => {
    if (!notificationsEnabled) {
      const granted = await requestPermission();
      if (granted) {
        setNotificationsEnabled(true);
        setPermissionDenied(false);
      } else {
        setPermissionDenied(true);
      }
    } else {
      setNotificationsEnabled(false);
      setPermissionDenied(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1" aria-label={t('notification.title')}>
          {notificationsEnabled ? (
            <Bell className="h-4 w-4" />
          ) : (
            <BellOff className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">{t('notification.title')}</span>
          <span className="ml-1 text-xs opacity-50">▼</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={4}>
        <DropdownMenuItem onClick={handleToggle}>
          {notificationsEnabled ? (
            <>
              <BellOff className="mr-2 h-4 w-4" />
              {t('notification.disable')}
            </>
          ) : (
            <>
              <Bell className="mr-2 h-4 w-4" />
              {t('notification.enable')}
            </>
          )}
        </DropdownMenuItem>
        {permissionDenied && (
          <div className="px-2 py-1.5 text-xs text-muted-foreground max-w-48">
            {t('notification.permissionDenied')}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}