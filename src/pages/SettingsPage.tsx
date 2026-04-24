import { useState, useEffect } from 'react';
import { settingsApi } from '../api/client';
import type { Settings } from '../types';
import { AlertDialog } from '../components/AlertDialog';

const TELETHON_LOGLEVEL_OPTIONS = [
  { label: 'ERROR', value: 40 },
  { label: 'WARNING', value: 30 },
  { label: 'INFO', value: 20 },
  { label: 'DEBUG', value: 10 },
] as const;

export function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alertDialog, setAlertDialog] = useState<{ isOpen: boolean; title: string; message: string; type?: 'info' | 'error' | 'success' }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await settingsApi.get();
      setSettings(response.data);
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    const settingsToSave = {
      ...settings,
      sleeptimer:
        typeof settings.sleeptimer === 'string' && settings.sleeptimer.trim() === ''
          ? 300
          : parseInt(String(settings.sleeptimer)) || 300,
      telethon_loglevel: settings.telethon_loglevel ?? 20,
    };

    try {
      await settingsApi.update(settingsToSave);
      setSettings(settingsToSave);
      setAlertDialog({
        isOpen: true,
        title: 'Успешно',
        message: 'Настройки сохранены',
        type: 'success',
      });
    } catch (error) {
      console.error('Ошибка сохранения настроек:', error);
      setAlertDialog({
        isOpen: true,
        title: 'Ошибка',
        message: 'Ошибка сохранения настроек',
        type: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof Settings, value: any) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value });
  };

  if (loading) {
    return <div className="text-center py-12">Загрузка...</div>;
  }

  if (!settings) {
    return <div className="text-center py-12">Ошибка загрузки настроек</div>;
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <h2 className="text-2xl font-normal text-gray-900 mb-6">Настройки</h2>

      <div className="bg-white shadow-md rounded-lg p-6 space-y-6">
        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Период опроса каналов (секунды) *
          </label>
          <input
            type="number"
            value={settings.sleeptimer}
            onChange={(e) => updateField('sleeptimer', e.target.value)}
            min="1"
            className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            ID чата для логов (опционально)
          </label>
          <input
            type="number"
            value={settings.logchatid || ''}
            onChange={(e) =>
              updateField('logchatid', e.target.value ? parseInt(e.target.value) : null)
            }
            placeholder="Оставьте пустым, если не нужно"
            className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            API ID
          </label>
          <input
            type="number"
            value={settings.api_id || ''}
            onChange={(e) =>
              updateField('api_id', e.target.value ? parseInt(e.target.value) : null)
            }
            placeholder="Получить на https://my.telegram.org"
            className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            API Hash
          </label>
          <input
            type="text"
            value={settings.api_hash || ''}
            onChange={(e) => updateField('api_hash', e.target.value || null)}
            placeholder="Получить на https://my.telegram.org"
            className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            String Session
          </label>
          <textarea
            value={settings.session || ''}
            onChange={(e) => updateField('session', e.target.value || null)}
            placeholder="String session из Telethon"
            rows={3}
            className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-xs resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Telethon loglevel
          </label>
          <select
            value={settings.telethon_loglevel ?? 20}
            onChange={(e) => updateField('telethon_loglevel', parseInt(e.target.value, 10))}
            className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent"
          >
            {TELETHON_LOGLEVEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.debug}
              onChange={(e) => updateField('debug', e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Режим отладки (Debug)</span>
          </label>
          <p className="mt-1 text-xs text-gray-500 ml-6">Включает расширенное логирование в консоль</p>
        </div>

        <div className="pt-6 border-t">
          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg transition-all duration-200 uppercase tracking-wide"
          >
            {saving ? 'Сохранение...' : 'Сохранить настройки'}
          </button>
        </div>
      </div>

      <AlertDialog
        isOpen={alertDialog.isOpen}
        onClose={() => setAlertDialog({ ...alertDialog, isOpen: false })}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
      />
    </div>
  );
}

