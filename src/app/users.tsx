import { useState } from 'react';
import { Badge, Button, Card, Field, ListRow, Note, Screen, Segmented, Sheet, SwitchRow } from '../components/ui';
import { currentUser } from '../mock/data';
import { useStore } from '../store/AppStore';
import { useFeedback } from '../store/Feedback';
import type { PortalUser } from '../types';
import { createId } from '../utils/format';

export default function UsersScreen() {
  const { users, saveUser, removeUser } = useStore();
  const { toast, confirm } = useFeedback();
  const [form, setForm] = useState<PortalUser | null>(null);
  const [error, setError] = useState<string>();
  const existing = users.some((u) => u.id === form?.id);
  const isSelf = form?.email === currentUser.email && existing;

  const open = (user: PortalUser) => {
    setError(undefined);
    setForm(user);
  };
  const save = () => {
    if (!form) return;
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Geçerli bir e-posta adresi giriniz');
    if (users.some((u) => u.email === form.email && u.id !== form.id)) return setError('Bu kullanıcı zaten kayıtlı');
    saveUser(form);
    setForm(null);
    toast(existing ? 'Kullanıcı güncellendi.' : 'Kullanıcı eklendi. Demo sürümünde davet gönderilmez.');
  };

  return (
    <Screen>
      <Button title="Yeni Kullanıcı" icon="person-add-outline" onPress={() => open({ id: createId(), email: '', role: 'Kullanıcı', active: false })} />
      <Card>
        {users.map((u) => (
          <ListRow key={u.id} icon="person-outline" tint="teal" title={u.email} subtitle={u.role} right={<Badge text={u.active ? 'Aktif' : 'Pasif'} tone={u.active ? 'success' : 'neutral'} />} onPress={() => open(u)} />
        ))}
      </Card>
      <Sheet visible={!!form} title={existing ? 'Kullanıcı bilgileri' : 'Yeni kullanıcı'} onClose={() => setForm(null)}>
        {form && (
          <>
            <Field label="e-Posta adresi" value={form.email} editable={!existing} onChangeText={(email) => setForm({ ...form, email })} keyboardType="email-address" autoCapitalize="none" error={error} />
            {isSelf ? <Note text="Kendi yetkinizi değiştiremez veya hesabınızı silemezsiniz." /> : (
              <>
                <Segmented value={form.role} onChange={(role) => setForm({ ...form, role })} options={[{ value: 'Kullanıcı', label: 'Kullanıcı' }, { value: 'Admin', label: 'Admin' }]} />
                {existing && <SwitchRow label="Aktif" value={form.active} onChange={(active) => setForm({ ...form, active })} />}
                <Button title={existing ? 'Kaydet' : 'Davet gönder'} onPress={save} />
                {existing && (
                  <Button
                    title="Sil" variant="outline" icon="trash-outline"
                    onPress={() => {
                      setForm(null);
                      confirm({ title: 'Kullanıcıyı sil', message: `${form.email} silinecek.`, action: 'Sil', destructive: true, onConfirm: () => removeUser(form.id) });
                    }}
                  />
                )}
              </>
            )}
          </>
        )}
      </Sheet>
    </Screen>
  );
}
