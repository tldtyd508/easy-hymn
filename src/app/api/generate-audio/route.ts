import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { lyrics, vibe } = await req.json();

        if (!lyrics) {
            return NextResponse.json(
                { error: '가사 텍스트가 필요합니다.' },
                { status: 400 }
            );
        }

        // Determine genre tags based on vibe
        let genreTags = 'traditional christian hymn, 4-part harmony, choir, gospel, pipe organ, emotional';
        if (vibe === '기쁜') {
            genreTags = 'upbeat christian praise, joyful gospel choir, energetic, acoustic guitar, drums';
        } else if (vibe === '잔잔한') {
            genreTags = 'soft contemporary christian, acoustic worship, gentle piano, calm, peaceful';
        } else if (vibe === '웅장한') {
            genreTags = 'epic christian hymn, full orchestra, massive choir, cinematic, powerful';
        } else if (vibe === '위로의') {
            genreTags = 'comforting christian worship, soft strings, warm vocal, healing, emotional';
        }

        const sunoApiUrl = process.env.SUNO_API_URL;
        const sunoApiKey = process.env.SUNO_API_KEY || '';

        if (!sunoApiUrl) {
            // Mock mode if no API URL is provided
            console.warn('SUNO_API_URL is not defined. Returning mock audio URL.');
            return NextResponse.json({
                audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
                message: '실제 API 연동을 위해 환경 변수에 SUNO_API_URL을 설정해 주세요.'
            });
        }

        // Call custom Suno API (e.g., unofficial Suno wrapper or user's custom endpoint)
        // Structure depends on the specific unofficial API wrapper
        const response = await fetch(`${sunoApiUrl}/api/custom_generate`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${sunoApiKey}`
            },
            body: JSON.stringify({
                prompt: lyrics,
                tags: genreTags,
                title: '뚝딱찬송 생성 곡',
                make_instrumental: false,
                wait_audio: true // Assuming the API wrapper can wait or poll internally
            })
        });

        if (!response.ok) {
            throw new Error(`Suno API Error: ${response.statusText}`);
        }

        const data = await response.json();

        // Most unofficial APIs return an array of clips
        const clips = data.data || data;
        const audioUrl = clips[0]?.audio_url || '';

        if (!audioUrl) {
            throw new Error('Suno API failed to return an audio URL.');
        }

        return NextResponse.json({ audioUrl });
    } catch (error: any) {
        console.error('Audio generation error:', error);
        return NextResponse.json(
            { error: error.message || '오디오 생성 중 오류가 발생했습니다.' },
            { status: 500 }
        );
    }
}
