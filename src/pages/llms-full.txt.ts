import { vollfassung } from '../lib/llms';
export function GET() {
  return new Response(vollfassung(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
