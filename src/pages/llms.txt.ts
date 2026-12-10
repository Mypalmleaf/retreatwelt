import { kurzfassung } from '../lib/llms';
export function GET() {
  return new Response(kurzfassung(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
