'use client';
import { useState } from 'react';
import { LiveKitRoom, VideoConference } from '@livekit/components-react';

export default function Home() {
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('viewer');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);

  const joinRoom = async (e) => {
    e.preventDefault();
    if (!username.trim()) return alert('Lütfen adınızı yazın!');
    const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;
    if (!serverUrl) {
      return alert('HATA: Vercel ayarlarında NEXT_PUBLIC_LIVEKIT_URL eksik!');
    }

    setLoading(true);
    try {
      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, role, password: role === 'host' ? password : undefined }),
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data.token) {
        return alert(data.error || 'Giriş yapılamadı. Sayfayı yenileyip tekrar deneyin.');
      }
      setPassword('');
      setToken(data.token);
    } catch {
      alert('Bağlantı kurulamadı. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', padding: '20px' }}>
        <form onSubmit={joinRoom} style={{ background: '#1e1e1e', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h2 style={{ margin: 0, textAlign: 'center' }}>Canlı Yayına Katıl</h2>
          <input
            type="text"
            placeholder="Adınız / Takma Adınız" maxLength={64}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff' }}
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{ padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff' }}
          >
            <option value="viewer">İzleyici Olarak Katıl (Telefon / PC)</option>
            <option value="host">Yayıncı Olarak Katıl (PC Ekran Paylaşımı)</option>
          </select>
          {role === 'host' && (
            <input
              type="password"
              placeholder="Yayıncı şifresi" autoComplete="current-password" required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ padding: '12px', borderRadius: '8px', border: '1px solid #333', background: '#2a2a2a', color: '#fff' }}
            />
          )}
          <button type="submit" disabled={loading} style={{ padding: '12px', borderRadius: '8px', border: 'none', background: '#0070f3', color: '#fff', fontWeight: 'bold', cursor: 'pointer' }}>
            {loading ? 'Bağlanılıyor...' : 'Odaya Gir'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={{ height: '100vh', width: '100vw' }}>
      <LiveKitRoom
        video={false}
        audio={false}
        token={token}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL.trim()}
        data-lk-theme="default"
        style={{ height: '100%' }}
        onDisconnected={() => setToken('')}
        onError={(err) => {
          alert('LIVEKIT BAĞLANTI HATASI: ' + err.message);
          setToken('');
        }}
      >
        <VideoConference />
      </LiveKitRoom>
    </div>
  );
}
