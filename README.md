# BrainDump

A task manager built around one idea: get everything out of your head first, then sort it out.

Most to-do apps expect you to already know what you want to do, when you want to do it, and which category it belongs in. That's a lot of friction for a brain that's trying to just *not forget things*. BrainDump skips the friction — you write (or say) everything on your mind, and Claude extracts the actual tasks.

---

## What it does

**Brain dump** — A big open text field. Write everything, stream of consciousness, voice dictation, whatever. Claude parses it into structured tasks with priorities, time estimates, and project grouping. You review and edit before anything gets saved.

**Today view** — A focused list of what you're actually working on today. Star tasks from anywhere to pin them here. Claude can suggest what to focus on if you're not sure where to start.

**All view** — Everything, filtered by status (active, waiting, someday, done) and grouped by project.

**Stale task surfacing** — Anything untouched for 7+ days gets flagged. There's a review sheet where you can complete, snooze, or delete them instead of letting them silently pile up.

---

## Stack

- **Next.js 15** — App Router, Server Actions, Server Components
- **Supabase** — Postgres, Row Level Security, Google OAuth
- **Claude** (`claude-opus-4-6`) — parses brain dumps, suggests daily focus
- **Tailwind CSS v4**
- **Web Speech API** — voice input, no third-party transcription service