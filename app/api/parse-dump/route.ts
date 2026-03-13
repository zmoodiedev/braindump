import Anthropic from '@anthropic-ai/sdk'
import { NextResponse } from 'next/server'
import type { ParsedTask } from '@/lib/types'

export const maxDuration = 60

const anthropic = new Anthropic()

const SYSTEM_PROMPT = `You are a task parser for an ADHD-focused task management app called BrainDump. Your job is to analyze raw brain dump text and extract every actionable item, thought, obligation, or project into structured tasks.

Rules:
- Extract ALL tasks — don't skip anything that sounds like work to be done
- Split compound items ("call John and send him the doc") into separate tasks
- Infer a project name from context (e.g. "client proposal" → "Client Proposal", "gym" → "Health", "taxes" → "Finance"). Use "Inbox" if no clear project.
- Set status:
  - "waiting" if explicitly waiting on another person or external event
  - "someday" if it's a vague future idea, aspiration, or "maybe" item
  - "todo" for everything actionable right now
- Set priority:
  - "high" for deadlines, urgent items, or things with real consequences
  - "low" for nice-to-haves, someday items, or minor tasks
  - "medium" for everything else
- Estimate time honestly in minutes. Use only: 15, 30, 45, 60, 90, 120, 180, 240
- Extract due dates only if explicitly mentioned (e.g. "by Friday", "due March 15"). Convert to ISO date string (YYYY-MM-DD). Today's reference date: use context clues.
- Extract waiting_on only if a specific person or thing is mentioned
- Keep titles concise and action-oriented (start with a verb when possible, max 80 chars)
- Put any extra context, URLs, or details in notes (or null if nothing extra)

Return ONLY a valid JSON array of tasks. No explanation, no markdown, no code blocks. Just the raw JSON array.

Example output:
[{"title":"Send project proposal to Sarah","notes":"Include pricing breakdown","project":"Client Work","priority":"high","estimated_mins":60,"status":"waiting","waiting_on":"Sarah's feedback","due_date":"2024-03-15"},{"title":"Research gym memberships","notes":null,"project":"Health","priority":"low","estimated_mins":30,"status":"someday","waiting_on":null,"due_date":null}]`

export async function POST(req: Request) {
  try {
    const { text } = await req.json() as { text: string }

    if (!text?.trim()) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 })
    }

    const stream = anthropic.messages.stream({
      model: 'claude-opus-4-6',
      max_tokens: 8192,
      thinking: { type: 'adaptive' },
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: text.trim() }],
    })

    const message = await stream.finalMessage()

    // Extract text from response (skip thinking blocks)
    const textBlock = message.content.find((b) => b.type === 'text')
    if (!textBlock || textBlock.type !== 'text') {
      return NextResponse.json({ error: 'No response from AI' }, { status: 500 })
    }

    // Parse the JSON — Claude should return a bare array but handle any wrapping
    let raw = textBlock.text.trim()
    // Strip markdown code block if present
    raw = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()

    const tasks = JSON.parse(raw) as ParsedTask[]

    if (!Array.isArray(tasks)) {
      return NextResponse.json({ error: 'Invalid AI response format' }, { status: 500 })
    }

    return NextResponse.json({ tasks })
  } catch (err) {
    console.error('[parse-dump]', err)
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Parse failed' },
      { status: 500 }
    )
  }
}
