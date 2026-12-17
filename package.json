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
    if (role === 'host' && password !== '1234') {
      return alert('Yayıncı şifresi hatalı! (Varsayılan: 1234)');
    }

    const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL;
    if (!serverUrl) {
      return alert('HATA: Vercel ayarlarında NEXT_PUBLIC_LIVEKIT_URL eksik!');
    }

    setLoading(true);
    try {
      const res = await fetch(
        `/api/token?room=ana-oda&username=${encodeURIComponent(username)}&host=${role === 'host'}`
      );
      const data = await res.json();
      
      if (!res.ok || !data.token) {
        alert('Sunucu Hatası: ' + (data.error || 'Token alınamadı.'));
        setLoading(false);
        return;
      }
      setToken(data.token);
    } catch (err) {
      alert('Bağlantı Hatası: ' + err.message);
    }
    setLoading(false);
  };

  if (!token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', padding: '20px' }}>
        <form onSubmit={joinRoom} style={{ background: '#1e1e1e', padding: '30px', borderRadius: '12px', width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h2 style={{ margin: 0, textAlign: 'center' }}>Canlı Yayına Katıl</h2>
          <input
            type="text"
            placeholder="Adınız / Takma Adınız"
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
              placeholder="Yayıncı Şifresi (Varsayılan: 1234)"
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
