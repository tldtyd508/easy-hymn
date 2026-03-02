import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export async function POST(req: Request) {
    try {
        // Initialize inside the request to prevent Next.js build errors when OPENAI_API_KEY is not set at build time
        const openai = new OpenAI({
            apiKey: process.env.OPENAI_API_KEY || 'dummy_key' // fallback for build check if needed
        });

        const { topic, vibe } = await req.json();

        if (!topic || !vibe) {
            return NextResponse.json(
                { error: '주제와 분위기는 필수입니다.' },
                { status: 400 }
            );
        }

        const systemPrompt = `
당신은 교회 예배 및 특성에 맞춘 전문 찬송가/CCM 작사가입니다.
사용자가 입력한 '주제'와 '분위기'를 바탕으로 찬송가 멜로디에 어울리는 영감 있고 구조적인 가사를 작성해 주세요.
반드시 [Verse 1], [Chorus], [Verse 2], [Chorus], [Bridge], [Chorus], [Outro], [End] 와 같은 구조(태그)를 명확히 포함해야 합니다.
이후 이어지는 Suno 음악 생성 AI 모델이 3~4분 분량으로 노래를 부르고 끝낼 수 있도록 적절한 길이(총 4~6문단)를 유지하고, 곡의 명확한 마무리를 위해 마지막에 [Outro]와 [End] 태그를 반드시 넣어주세요.
가장 중요한 점은, 답변으로 **"오직 가사 텍스트 객체"만** 출력해야 합니다. 부연 설명이나 제목 등 추가적인 텍스트는 일절 금지합니다.
    `.trim();

        const userPrompt = `
주제: ${topic}
분위기: ${vibe}
    `.trim();

        const completion = await openai.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            model: 'gpt-4o',
            temperature: 0.7,
            max_tokens: 1000,
        });

        const lyrics = completion.choices[0].message.content?.trim() || '';

        return NextResponse.json({ lyrics });
    } catch (error: any) {
        console.error('Lyrics generation error:', error);
        return NextResponse.json(
            { error: error.message || '가사 생성 중 오류가 발생했습니다.' },
            { status: 500 }
        );
    }
}
