import { useState, useEffect, useRef } from 'react';
import { profilesApi } from '../api/client';
import type { Profile } from '../types';
import { ProfileForm } from '../components/ProfileForm';
import { ProfileCard } from '../components/ProfileCard';
import { Modal } from '../components/Modal';
import { AlertDialog } from '../components/AlertDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function ProfilesPage() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alertDialog, setAlertDialog] = useState<{ isOpen: boolean; title: string; message: string; type?: 'info' | 'error' | 'success' }>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
  });
  const [confirmDialog, setConfirmDialog] = useState<{ isOpen: boolean; title: string; message: string; onConfirm: () => void }>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => { },
  });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    try {
      const response = await profilesApi.getAll();
      setProfiles(response.data);
    } catch (error) {
      console.error('Ошибка загрузки профилей:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (profile: Profile) => {
    try {
      if (editingProfile) {
        await profilesApi.update(editingProfile.name, profile);
      } else {
        await profilesApi.create(profile);
      }
      await loadProfiles();
      setEditingProfile(null);
      setIsModalOpen(false);
    } catch (error) {
      console.error('Ошибка сохранения профиля:', error);
      setAlertDialog({
        isOpen: true,
        title: 'Ошибка',
        message: 'Ошибка сохранения профиля',
        type: 'error',
      });
    }
  };

  const handleEdit = (profile: Profile) => {
    setEditingProfile(profile);
    setIsModalOpen(true);
  };

  const handleDelete = (name: string) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Подтверждение удаления',
      message: `Удалить профиль "${name}"?`,
      onConfirm: async () => {
        try {
          await profilesApi.delete(name);
          await loadProfiles();
        } catch (error) {
          console.error('Ошибка удаления профиля:', error);
          setAlertDialog({
            isOpen: true,
            title: 'Ошибка',
            message: 'Ошибка удаления профиля',
            type: 'error',
          });
        }
      },
    });
  };

  const handleCancel = () => {
    setEditingProfile(null);
    setIsModalOpen(false);
  };

  const handleCreate = () => {
    setEditingProfile(null);
    setIsModalOpen(true);
  };

  const handleToggle = async (profile: Profile) => {
    const newEnable = !profile.enable;
    try {
      // Update local state immediately for responsiveness
      setProfiles(prevProfiles =>
        prevProfiles.map(p =>
          p.name === profile.name ? { ...p, enable: newEnable } : p
        )
      );

      await profilesApi.update(profile.name, { enable: newEnable });
      // We don't call loadProfiles() here to preserve current order
    } catch (error) {
      // Revert local state if API call fails
      setProfiles(prevProfiles =>
        prevProfiles.map(p =>
          p.name === profile.name ? { ...p, enable: profile.enable } : p
        )
      );

      console.error('Ошибка переключения состояния профиля:', error);
      setAlertDialog({
        isOpen: true,
        title: 'Ошибка',
        message: 'Ошибка переключения состояния профиля',
        type: 'error',
      });
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
        <p className="mt-4 text-gray-600">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-0">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-normal text-gray-900">Профили</h2>
        <button
          onClick={handleCreate}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-md hover:shadow-lg transition-shadow duration-200 uppercase tracking-wide"
        >
          + Создать профиль
        </button>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={handleCancel}
        title={editingProfile ? 'Редактировать профиль' : 'Создать профиль'}
        footer={
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded text-sm font-medium transition-colors uppercase tracking-wide"
            >
              Отмена
            </button>
            <button
              type="button"
              onClick={() => formRef.current?.requestSubmit()}
              className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700 shadow-md hover:shadow-lg transition-all duration-200 uppercase tracking-wide"
            >
              Сохранить
            </button>
          </div>
        }
      >
        <ProfileForm
          profile={editingProfile}
          onSave={handleSave}
          onCancel={handleCancel}
          formRef={formRef}
        />
      </Modal>

      <div className="grid grid-cols-1 gap-6">
        {profiles.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Нет профилей. Создайте первый профиль.
          </div>
        ) : (
          profiles.map((profile) => (
            <ProfileCard
              key={profile.name}
              profile={profile}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onToggle={handleToggle}
            />
          ))
        )}
      </div>

      <AlertDialog
        isOpen={alertDialog.isOpen}
        onClose={() => setAlertDialog({ ...alertDialog, isOpen: false })}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
        onConfirm={confirmDialog.onConfirm}
        title={confirmDialog.title}
        message={confirmDialog.message}
        confirmText="Удалить"
        type="danger"
      />
    </div>
  );
}

