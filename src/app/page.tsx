'use client';

import { useState } from 'react';

type AppState = 'idle' | 'generating-lyrics' | 'generating-audio' | 'result' | 'error';
type Vibe = '경건한' | '기쁜' | '잔잔한' | '웅장한' | '위로의';

const VIBES: { label: Vibe; icon: string; desc: string }[] = [
  { label: '경건한', icon: '🕯️', desc: '조용히 예배하는 마음으로' },
  { label: '기쁜', icon: '🙌', desc: '밝고 경쾌하게 기쁨을' },
  { label: '잔잔한', icon: '🕊️', desc: '평화롭고 고요한 멜로디' },
  { label: '웅장한', icon: '🎺', desc: '크고 웅장한 오케스트라' },
  { label: '위로의', icon: '🫂', desc: '따뜻하게 감싸주는 노래' },
];

export default function Home() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [topic, setTopic] = useState('');
  const [selectedVibe, setSelectedVibe] = useState<Vibe>('경건한');
  const [lyrics, setLyrics] = useState('');
  const [audioUrl, setAudioUrl] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setErrorMessage('');
    setLyrics('');
    setAudioUrl('');
    setAppState('generating-lyrics');

    try {
      // 1. 가사 생성
      const lyricsRes = await fetch('/api/generate-lyrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, vibe: selectedVibe })
      });
      const lyricsData = await lyricsRes.json();

      if (!lyricsRes.ok) throw new Error(lyricsData.error || '가사 생성 실패');
      setLyrics(lyricsData.lyrics);

      // 2. 오디오 생성
      setAppState('generating-audio');
      const audioRes = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lyrics: lyricsData.lyrics, vibe: selectedVibe })
      });
      const audioData = await audioRes.json();

      if (!audioRes.ok) throw new Error(audioData.error || '음원 생성 실패');
      setAudioUrl(audioData.audioUrl);

      setAppState('result');
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message);
      setAppState('error');
    }
  };

  const handleReset = () => {
    setAppState('idle');
    setTopic('');
    setSelectedVibe('경건한');
    setLyrics('');
    setAudioUrl('');
    setErrorMessage('');
  };

  return (
    <main className="container">
      <header style={{ textAlign: 'center', marginBottom: '3rem', marginTop: '2rem' }} className="animate-fade-in">
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>
          <span className="title-gradient">뚝딱찬송</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>
          갑작스러운 <b>특송</b> 부탁도 이제 두렵지 않습니다.
        </p>
      </header>

      {/* 1. 입력 폼 (Idle State) */}
      {appState === 'idle' && (
        <form onSubmit={handleGenerate} className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>

          {/* 주제 입력 */}
          <div style={{ marginBottom: '2rem' }}>
            <label style={{ display: 'block', fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.8rem' }}>
              1. 이번 찬양의 <span style={{ color: 'var(--primary)' }}>주제</span>는 무엇인가요?
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="예: 다윗이 골리앗을 이긴 용기, 요한복음 3장 16절의 사랑, 청년부 헌신예배 다짐 등"
              required
              rows={3}
              style={{
                width: '100%',
                padding: '1rem',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                background: 'var(--surface)',
                fontSize: '1rem',
                resize: 'none',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
              onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* 분위기 선택 */}
          <div style={{ marginBottom: '2.5rem' }}>
            <label style={{ display: 'block', fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.8rem' }}>
              2. 어떤 <span style={{ color: 'var(--primary)' }}>분위기</span>의 곡을 원하시나요?
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem' }}>
              {VIBES.map((vibe) => (
                <button
                  key={vibe.label}
                  type="button"
                  onClick={() => setSelectedVibe(vibe.label)}
                  style={{
                    padding: '1rem',
                    borderRadius: '12px',
                    border: `2px solid ${selectedVibe === vibe.label ? 'var(--primary)' : 'var(--border)'}`,
                    background: selectedVibe === vibe.label ? 'rgba(99, 102, 241, 0.1)' : 'var(--surface)',
                    textAlign: 'center',
                    transition: 'all 0.2s',
                    transform: selectedVibe === vibe.label ? 'translateY(-2px)' : 'none',
                  }}
                >
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{vibe.icon}</div>
                  <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{vibe.label}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{vibe.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              padding: '1.2rem',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
              color: 'white',
              fontSize: '1.2rem',
              fontWeight: 700,
              border: 'none',
              boxShadow: '0 4px 14px 0 rgba(99, 102, 241, 0.39)',
              transition: 'transform 0.2s, box-shadow 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(99, 102, 241, 0.4)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(99, 102, 241, 0.39)';
            }}
          >
            멋진 찬송가 만들기 ✨
          </button>
        </form>
      )}

      {/* 2. 로딩 화면 (Loading State) */}
      {(appState === 'generating-lyrics' || appState === 'generating-audio') && (
        <div className="glass-panel animate-fade-in" style={{ padding: '4rem 2rem', textAlign: 'center' }}>
          <div className="loading-spinner"></div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, margin: '2rem 0 1rem' }}>
            <span className="title-gradient">
              {appState === 'generating-lyrics' ? 'AI가 가사를 작성하고 있습니다...' : 'AI가 찬송가를 부르고 있습니다...'}
            </span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: 1.6 }}>
            "주제: {topic}"<br />
            선택하신 '{selectedVibe}' 분위기에 맞춰<br />
            {appState === 'generating-lyrics'
              ? '영감 있는 가사를 한 줄씩 적어나가고 있습니다.'
              : '작성된 가사에 어울리는 멜로디와 화음을 입히고 있습니다. 이 과정은 약 1~2분 소요될 수 있습니다.'}
          </p>
        </div>
      )}

      {/* 에러 화면 */}
      {appState === 'error' && (
        <div className="glass-panel animate-fade-in" style={{ padding: '4rem 2rem', textAlign: 'center', borderColor: '#fca5a5' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '1rem', color: '#ef4444' }}>
            생성 중 문제가 발생했습니다
          </h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{errorMessage}</p>
          <button
            onClick={handleReset}
            style={{
              padding: '1rem 2rem',
              borderRadius: '12px',
              border: '2px solid var(--border)',
              background: 'transparent',
              fontSize: '1.1rem',
              fontWeight: 600,
            }}
          >
            다시 시도하기
          </button>
        </div>
      )}

      {/* 3. 결과 화면 (Result State) */}
      {appState === 'result' && (
        <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>완성된 찬송가 🎶</h2>
            <span style={{
              background: 'rgba(99, 102, 241, 0.1)',
              color: 'var(--primary)',
              padding: '0.4rem 0.8rem',
              borderRadius: '20px',
              fontSize: '0.9rem',
              fontWeight: 600
            }}>
              {selectedVibe}
            </span>
          </div>

          {/* 오디오 플레이어 */}
          <div style={{
            background: 'var(--surface)',
            padding: '1.5rem',
            borderRadius: '16px',
            marginBottom: '2rem',
            border: '1px solid var(--border)'
          }}>
            <p style={{ fontWeight: 600, marginBottom: '1rem' }}>음원 듣기</p>
            {audioUrl ? (
              <audio controls style={{ width: '100%', outline: 'none' }} key={audioUrl}>
                <source src={audioUrl} type="audio/mpeg" />
                브라우저가 오디오 재생을 지원하지 않습니다.
              </audio>
            ) : (
              <p style={{ color: 'var(--text-muted)' }}>음원을 불러올 수 없습니다.</p>
            )}
            {audioUrl.includes('soundhelix') && (
              <p style={{ color: '#f59e0b', fontSize: '0.9rem', marginTop: '1rem' }}>
                * 환경변수에 SUNO_API_URL이 설정되지 않아, 데모(Mock) 음원이 재생되었습니다.
              </p>
            )}
          </div>

          {/* 가사 */}
          <div style={{ marginBottom: '2.5rem' }}>
            <p style={{ fontWeight: 600, marginBottom: '1rem' }}>가사 (Lyrics)</p>
            <div style={{
              background: 'var(--surface)',
              padding: '1.5rem',
              borderRadius: '16px',
              border: '1px solid var(--border)',
              lineHeight: 1.8,
              textAlign: 'center',
              whiteSpace: 'pre-line'
            }}>
              {lyrics || '가사를 불러올 수 없습니다.'}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <button
              onClick={handleReset}
              style={{
                padding: '1rem',
                borderRadius: '12px',
                border: '2px solid var(--border)',
                background: 'transparent',
                fontSize: '1.1rem',
                fontWeight: 600,
                color: 'var(--foreground)',
              }}
            >
              다시 만들기
            </button>
            <a
              href={audioUrl}
              target="_blank"
              download="hymn.mp3"
              style={{
                display: 'block',
                textAlign: 'center',
                padding: '1rem',
                borderRadius: '12px',
                background: 'var(--primary)',
                color: 'white',
                fontSize: '1.1rem',
                fontWeight: 600,
              }}
            >
              MP3 다운로드 ↓
            </a>
          </div>
        </div>
      )}
    </main>
  );
}
