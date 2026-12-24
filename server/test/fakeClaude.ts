// A tiny stand-in for the Claude API, so the real SDK (requests, stream parsing) is tested.
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import Anthropic from '@anthropic-ai/sdk';

export interface Fake { claude: Anthropic; requests: any[]; next: { text: string; stop?: string; status?: number; usage?: object }; close(): void }
export async function fakeClaude(): Promise<Fake> {
  const fake = { requests: [], next: { text: '你好。\n===\nHallo.' } } as unknown as Fake;
  const srv = createServer((req, res) => {
    let body = '';
    req.on('data', (d) => body += d);
    req.on('end', () => {
      fake.requests.push({ ...JSON.parse(body), beta: req.headers['anthropic-beta'] });
      const n = fake.next;
      if (n.status) { res.writeHead(n.status, { 'content-type': 'application/json' }); res.end('{"type":"error","error":{"type":"api_error","message":"x"}}'); return; }
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      const ev = (type: string, o: object) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...o })}\n\n`);
      ev('message_start', { message: { id: 'm', type: 'message', role: 'assistant', model: 'claude-opus-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1000, output_tokens: 1 } } });
      ev('content_block_start', { index: 0, content_block: { type: 'text', text: '' } });
      for (const t of n.text.match(/[\s\S]{1,5}/g) ?? []) ev('content_block_delta', { index: 0, delta: { type: 'text_delta', text: t } });
      ev('content_block_stop', { index: 0 });
      ev('message_delta', { delta: { stop_reason: n.stop ?? 'end_turn', stop_sequence: null }, usage: { output_tokens: 200, ...n.usage } });
      ev('message_stop', {});
      res.end();
    });
  });
  await new Promise<void>((r) => srv.listen(0, '127.0.0.1', r));
  fake.claude = new Anthropic({ apiKey: 'test', baseURL: `http://127.0.0.1:${(srv.address() as AddressInfo).port}`, maxRetries: 0 });
  fake.close = () => srv.close();
  return fake;
}
