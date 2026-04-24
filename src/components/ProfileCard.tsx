import type { Profile } from '../types';

interface ProfileCardProps {
  profile: Profile;
  onEdit: (profile: Profile) => void;
  onDelete: (name: string) => void;
  onToggle: (profile: Profile) => void;
}

export function ProfileCard({ profile, onEdit, onDelete, onToggle }: ProfileCardProps) {
  const formatLastUpdate = (lastupdate?: string | Date | number) => {
    if (!lastupdate) return null;

    try {
      const date = typeof lastupdate === 'number' ? new Date(lastupdate * 1000) : new Date(lastupdate);

      if (isNaN(date.getTime())) return null;

      return date.toLocaleString('ru-RU', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return null;
    }
  };

  const lastUpdateFormatted = formatLastUpdate(profile.lastupdate);

  return (
    <div
      className={`bg-white shadow-md hover:shadow-lg transition-all duration-200 rounded-lg p-6 border-l-4 ${
        profile.enable ? 'border-green-500' : 'border-gray-300'
      }`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-4">
            <h3 className="text-lg font-medium text-gray-900">{profile.name}</h3>

            <button
              onClick={() => onToggle(profile)}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 ${
                profile.enable ? 'bg-green-500' : 'bg-gray-300'
              }`}
              aria-pressed={profile.enable}
            >
              <span className="sr-only">Toggle Profile</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  profile.enable ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>

            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                profile.enable ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {profile.enable ? 'Активен' : 'Отключен'}
            </span>
          </div>
          {lastUpdateFormatted && (
            <p className="text-xs text-gray-500 mt-1">Последнее обновление: {lastUpdateFormatted}</p>
          )}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(profile)}
            className="text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded text-sm font-medium transition-colors"
          >
            Редактировать
          </button>
          <button
            onClick={() => onDelete(profile.name)}
            className="text-red-600 hover:bg-red-50 px-3 py-1.5 rounded text-sm font-medium transition-colors"
          >
            Удалить
          </button>
        </div>
      </div>

      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        <div>
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">Каналы</h4>
          <div className="flex flex-wrap gap-2">
            {profile.channels.map((channel) => (
              <span
                key={channel}
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700"
              >
                {channel}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-3">
            Правила вывода
          </h4>
          <div className="space-y-4">
            {profile.output.map((output, idx) => (
              <div key={idx} className="border-l-4 border-blue-500 pl-4 bg-gray-50 rounded-r py-2">
                <div className="text-sm text-gray-600 mb-1">
                  <strong>Целевой канал:</strong> {String(output.output_channel)}
                </div>
                {output.all_messages ? (
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Режим:</span> Все сообщения
                    {output.ex_rules && output.ex_rules.length > 0 && (
                      <div className="mt-1 ml-4">
                        <span className="font-medium">Исключения:</span>
                        <ul className="list-disc list-inside">
                          {output.ex_rules.map((rule, ruleIdx) => (
                            <li key={ruleIdx} className="font-mono text-xs">
                              {rule.regex}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Логика:</span>{' '}
                      {output.any_matching ? 'Любое правило' : 'Все правила'}
                    </div>
                    {output.rules && output.rules.length > 0 && (
                      <div className="mt-1 ml-4">
                        <span className="font-medium">Правила:</span>
                        <ul className="list-disc list-inside">
                          {output.rules.map((rule, ruleIdx) => (
                            <li key={ruleIdx} className="font-mono text-xs">
                              {rule.regex}
                              {rule.eval && <span className="text-gray-500"> (eval: {rule.eval})</span>}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
                {output.exec && (
                  <div className="mt-2 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">Обработка:</span> включена
                    </div>
                    {output.exec_code && (
                      <pre className="mt-1 whitespace-pre-wrap rounded bg-white p-2 font-mono text-xs text-gray-700 border border-gray-200">
                        {output.exec_code}
                      </pre>
                    )}
                  </div>
                )}
                {output.hide_forward && (
                  <div className="text-xs text-gray-500 mt-1">Скрыть форвард</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
