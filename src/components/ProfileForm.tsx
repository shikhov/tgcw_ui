import { useEffect, useState } from 'react';
import type { ExRule, Output, Profile, Rule } from '../types';

interface ProfileFormProps {
  profile: Profile | null;
  onSave: (profile: Profile) => void;
  onCancel: () => void;
  formRef?: React.RefObject<HTMLFormElement>;
}

export function ProfileForm({ profile, onSave, formRef }: ProfileFormProps) {
  const [name, setName] = useState('');
  const [enable, setEnable] = useState(true);
  const [channels, setChannels] = useState<string[]>([]);
  const [outputs, setOutputs] = useState<Output[]>([]);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setEnable(profile.enable ?? true);
      setChannels((profile.channels || []).map(String));
      setOutputs(
        (profile.output || []).map((output) => ({
          ...output,
          rules: (output.rules || []).map((r) => ({
            regex: r.regex || '',
            eval: r.eval || '',
          })),
          ex_rules: (output.ex_rules || []).map((r) => ({
            regex: r.regex || '',
            eval: r.eval || '',
          })),
          exec: Boolean(output.exec),
          exec_code: output.exec_code || '',
        }))
      );
    } else {
      setName('');
      setEnable(true);
      setChannels(['']);
      setOutputs([]);
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const processedOutputs = outputs.map((o) => {
      const output = { ...o };
      const outputChannel = output.output_channel;
      let processedChannel: string | number = outputChannel;

      if (typeof outputChannel === 'string') {
        const trimmed = outputChannel.trim();
        if (trimmed !== '' && /^-?\d+$/.test(trimmed)) {
          const intValue = parseInt(trimmed, 10);
          if (!isNaN(intValue) && isFinite(intValue)) {
            processedChannel = intValue;
          }
        }
      } else if (typeof outputChannel === 'number') {
        processedChannel = Number.isInteger(outputChannel) ? outputChannel : Math.floor(outputChannel);
      }

      output.output_channel = processedChannel;

      if (output.rules) {
        output.rules = output.rules
          .map((r) => {
            const rule: Partial<Rule> = {};
            if (r.regex.trim()) rule.regex = r.regex.trim();
            if (r.eval.trim()) rule.eval = r.eval.trim();
            return rule;
          })
          .filter((r) => r.regex || r.eval) as Rule[];

        if (output.rules.length === 0) delete output.rules;
      }

      if (output.ex_rules) {
        output.ex_rules = output.ex_rules
          .map((r) => {
            const rule: Partial<ExRule> = {};
            if (r.regex.trim()) rule.regex = r.regex.trim();
            if (r.eval.trim()) rule.eval = r.eval.trim();
            return rule;
          })
          .filter((r) => r.regex || r.eval) as ExRule[];

        if (output.ex_rules.length === 0) delete output.ex_rules;
      }

      output.exec = Boolean(output.exec);
      output.exec_code = output.exec_code ?? '';

      return output;
    });

    onSave({
      name: name.trim(),
      enable,
      channels: channels
        .map((c) => c.trim())
        .filter((c) => c !== '')
        .map((c) => (/^-?\d+$/.test(c) ? parseInt(c, 10) : c)),
      output: processedOutputs,
    });
  };

  const addChannel = () => {
    setChannels([...channels, '']);
  };

  const removeChannel = (index: number) => {
    setChannels(channels.filter((_, i) => i !== index));
  };

  const updateChannel = (index: number, value: string) => {
    const updated = [...channels];
    updated[index] = value;
    setChannels(updated);
  };

  const addOutput = () => {
    setOutputs([
      ...outputs,
      {
        output_channel: '',
        all_messages: false,
        any_matching: true,
        hide_forward: false,
        filter_dupes: false,
        exec: false,
        exec_code: '',
      },
    ]);
  };

  const removeOutput = (index: number) => {
    setOutputs(outputs.filter((_, i) => i !== index));
  };

  const updateOutput = (index: number, field: keyof Output, value: string | boolean | number | Rule[] | ExRule[]) => {
    const updated = [...outputs];
    const nextOutput = { ...updated[index], [field]: value };

    if (field === 'exec' && value === true) {
      nextOutput.hide_forward = false;
    }

    updated[index] = nextOutput;
    setOutputs(updated);
  };

  const addRule = (outputIndex: number) => {
    setOutputs(
      outputs.map((output, idx) => {
        if (idx === outputIndex) {
          return {
            ...output,
            rules: [...(output.rules || []), { regex: '', eval: '' }],
          };
        }
        return output;
      })
    );
  };

  const removeRule = (outputIndex: number, ruleIndex: number) => {
    setOutputs(
      outputs.map((output, idx) => {
        if (idx === outputIndex && output.rules) {
          return {
            ...output,
            rules: output.rules.filter((_, i) => i !== ruleIndex),
          };
        }
        return output;
      })
    );
  };

  const updateRule = (outputIndex: number, ruleIndex: number, field: keyof Rule, value: string) => {
    setOutputs(
      outputs.map((output, idx) => {
        if (idx === outputIndex && output.rules) {
          const updatedRules = [...output.rules];
          updatedRules[ruleIndex] = { ...updatedRules[ruleIndex], [field]: value };
          return {
            ...output,
            rules: updatedRules,
          };
        }
        return output;
      })
    );
  };

  const addExRule = (outputIndex: number) => {
    setOutputs(
      outputs.map((output, idx) => {
        if (idx === outputIndex) {
          return {
            ...output,
            ex_rules: [...(output.ex_rules || []), { regex: '', eval: '' }],
          };
        }
        return output;
      })
    );
  };

  const removeExRule = (outputIndex: number, ruleIndex: number) => {
    setOutputs(
      outputs.map((output, idx) => {
        if (idx === outputIndex && output.ex_rules) {
          return {
            ...output,
            ex_rules: output.ex_rules.filter((_, i) => i !== ruleIndex),
          };
        }
        return output;
      })
    );
  };

  const updateExRule = (outputIndex: number, ruleIndex: number, field: keyof ExRule, value: string) => {
    setOutputs(
      outputs.map((output, idx) => {
        if (idx === outputIndex && output.ex_rules) {
          const updatedExRules = [...output.ex_rules];
          updatedExRules[ruleIndex] = { ...updatedExRules[ruleIndex], [field]: value };
          return {
            ...output,
            ex_rules: updatedExRules,
          };
        }
        return output;
      })
    );
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div className="space-y-6 py-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
              Имя профиля *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent"
            />
          </div>
          <div className="pt-4 flex items-center">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={enable}
                onChange={(e) => setEnable(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">Активен</span>
            </label>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">Каналы</label>
            <button
              type="button"
              onClick={addChannel}
              className="text-sm text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors font-medium uppercase tracking-wide"
            >
              + Добавить канал
            </button>
          </div>
          <div className="space-y-3">
            {channels.map((channel, index) => (
              <div key={index} className="flex gap-3 items-end">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Имя канала или ID"
                    value={channel}
                    onChange={(e) => updateChannel(index, e.target.value)}
                    className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeChannel(index)}
                  className="text-red-600 hover:bg-red-50 rounded-full p-2 transition-colors"
                  aria-label="Удалить канал"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
              Правила вывода
            </label>
            <button
              type="button"
              onClick={addOutput}
              className="text-sm text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors font-medium uppercase tracking-wide"
            >
              + Добавить правило вывода
            </button>
          </div>
          <div className="space-y-4">
            {outputs.map((output, outputIndex) => (
              <div key={outputIndex} className="border border-gray-300 rounded-lg p-4 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-medium text-gray-900">Правило вывода #{outputIndex + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeOutput(outputIndex)}
                    className="text-red-600 hover:bg-red-50 rounded px-2 py-1 text-sm transition-colors font-medium"
                  >
                    Удалить
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                      Целевой канал *
                    </label>
                    <input
                      type="text"
                      value={String(output.output_channel)}
                      onChange={(e) => updateOutput(outputIndex, 'output_channel', e.target.value)}
                      placeholder="Имя канала, ID или ссылка"
                      required
                      className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent"
                    />
                  </div>

                  <div className="flex flex-wrap gap-x-6 gap-y-2">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`all_messages_${outputIndex}`}
                        checked={output.all_messages || false}
                        onChange={(e) => updateOutput(outputIndex, 'all_messages', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor={`all_messages_${outputIndex}`} className="ml-2 text-sm text-gray-700">
                        Пересылать все сообщения
                      </label>
                    </div>

                    {!output.all_messages && (
                      <>
                        {!output.exec && (
                          <div className="flex items-center">
                            <input
                              type="checkbox"
                              id={`hide_forward_${outputIndex}`}
                              checked={output.hide_forward || false}
                              onChange={(e) => updateOutput(outputIndex, 'hide_forward', e.target.checked)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <label htmlFor={`hide_forward_${outputIndex}`} className="ml-2 text-sm text-gray-700">
                              Скрывать форвард
                            </label>
                          </div>
                        )}

                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            id={`filter_dupes_${outputIndex}`}
                            checked={output.filter_dupes || false}
                            onChange={(e) => updateOutput(outputIndex, 'filter_dupes', e.target.checked)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <label htmlFor={`filter_dupes_${outputIndex}`} className="ml-2 text-sm text-gray-700">
                            Фильтровать дубли
                          </label>
                        </div>
                      </>
                    )}
                  </div>

                  {output.all_messages ? (
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                          Правила исключения
                        </label>
                        <button
                          type="button"
                          onClick={() => addExRule(outputIndex)}
                          className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors font-medium uppercase tracking-wide"
                        >
                          + Добавить
                        </button>
                      </div>
                      {output.ex_rules && output.ex_rules.length > 0 && (
                        <div className="space-y-3">
                          {output.ex_rules.map((rule, ruleIndex) => (
                            <div key={ruleIndex} className="space-y-2">
                              <div className="flex gap-3 items-end">
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    placeholder="Регулярное выражение"
                                    value={rule.regex}
                                    onChange={(e) => updateExRule(outputIndex, ruleIndex, 'regex', e.target.value)}
                                    className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeExRule(outputIndex, ruleIndex)}
                                  className="text-red-600 hover:bg-red-50 rounded-full p-2 transition-colors"
                                  aria-label="Удалить правило"
                                >
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                              <input
                                type="text"
                                placeholder="Eval выражение"
                                value={rule.eval}
                                onChange={(e) => updateExRule(outputIndex, ruleIndex, 'eval', e.target.value)}
                                className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center space-x-6">
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            id={`any_${outputIndex}`}
                            name={`matching_${outputIndex}`}
                            checked={output.any_matching !== false}
                            onChange={() => updateOutput(outputIndex, 'any_matching', true)}
                            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Любое правило</span>
                        </label>
                        <label className="flex items-center cursor-pointer">
                          <input
                            type="radio"
                            id={`all_${outputIndex}`}
                            name={`matching_${outputIndex}`}
                            checked={output.any_matching === false}
                            onChange={() => updateOutput(outputIndex, 'any_matching', false)}
                            className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Все правила</span>
                        </label>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-3">
                          <label className="block text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Правила
                          </label>
                          <button
                            type="button"
                            onClick={() => addRule(outputIndex)}
                            className="text-xs text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors font-medium uppercase tracking-wide"
                          >
                            + Добавить правило
                          </button>
                        </div>
                        {output.rules && output.rules.length > 0 && (
                          <div className="space-y-3">
                            {output.rules.map((rule, ruleIndex) => (
                              <div key={ruleIndex} className="space-y-2">
                                <div className="flex gap-3 items-end">
                                  <div className="flex-1">
                                    <input
                                      type="text"
                                      placeholder="Регулярное выражение"
                                      value={rule.regex}
                                      onChange={(e) => updateRule(outputIndex, ruleIndex, 'regex', e.target.value)}
                                      className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => removeRule(outputIndex, ruleIndex)}
                                    className="text-red-600 hover:bg-red-50 rounded-full p-2 transition-colors"
                                    aria-label="Удалить правило"
                                  >
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                  </button>
                                </div>
                                <input
                                  type="text"
                                  placeholder="Eval выражение"
                                  value={rule.eval}
                                  onChange={(e) => updateRule(outputIndex, ruleIndex, 'eval', e.target.value)}
                                  className="w-full px-0 py-2 border-0 border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  <div className="space-y-3 border-t border-gray-200 pt-4">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        id={`exec_${outputIndex}`}
                        checked={output.exec || false}
                        onChange={(e) => updateOutput(outputIndex, 'exec', e.target.checked)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor={`exec_${outputIndex}`} className="ml-2 text-sm text-gray-700">
                        Обработка
                      </label>
                    </div>

                    {output.exec && (
                      <div>
                        <label
                          htmlFor={`exec_code_${outputIndex}`}
                          className="block text-xs font-medium text-gray-500 uppercase tracking-wide mb-2"
                        >
                          Код обработки
                        </label>
                        <textarea
                          id={`exec_code_${outputIndex}`}
                          value={output.exec_code || ''}
                          onChange={(e) => updateOutput(outputIndex, 'exec_code', e.target.value)}
                          rows={6}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500 transition-colors bg-transparent font-mono text-sm resize-y"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </form>
  );
}
