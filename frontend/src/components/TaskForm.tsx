import { useState, type FormEvent } from 'react';
import { API_URL } from '../lib/api';
import type { Priority, Task } from '../types';

interface Props {
  token: string;
  onCreated: (task: Task) => void;
  onUnauthorized: () => void;
}

export function TaskForm({ token, onCreated, onUnauthorized }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reason, setReason] = useState<string | null>(null);

  async function handleSuggest() {
    if (title.trim().length < 3) {
      setError('Isi judul minimal 3 karakter');
      return;
    }

    setLoading(true);
    setError(null);
    setReason(null);

    try {
      const res = await fetch(`${API_URL}/ai/suggest-priority`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description }),
      });

      if (!res.ok) {
        setError('Saran AI sedang tidak tersedia');
        return;
      }

      const data = await res.json();
      setPriority(data.priority);
      setReason(data.reason);
    } catch {
      setError('Saran AI sedang tidak tersedia');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, priority }),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) {
        setSaveError('Gagal menyimpan. Judul minimal 3 karakter.');
        return;
      }
      onCreated(await res.json());
      setTitle('');
      setDescription('');
      setPriority('medium');
      setReason(null);
      setError(null);
    } catch {
      setSaveError('Backend tidak dapat dihubungi');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Tambah Task</h2>
      <label>
        Judul
        <input value={title} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <label>
        Deskripsi
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <button type="button" onClick={handleSuggest} disabled={loading}>
        {loading ? 'Meminta saran...' : 'Saran Prioritas AI'}
      </button>
      {error && <p className="error">{error}</p>}

      <label>
        Prioritas
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
          <option value="low">low</option>
          <option value="medium">medium</option>
          <option value="high">high</option>
        </select>
      </label>
      {reason && <p>Saran AI (bisa Anda ubah): {reason}</p>}

      {saveError && <p className="error">{saveError}</p>}
      <button type="submit" disabled={saving}>
        {saving ? 'Menyimpan...' : 'Tambah Task'}
      </button>
    </form>
  );
}