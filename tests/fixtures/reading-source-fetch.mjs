import { appendFileSync } from 'node:fs';

const mode = process.env.READING_SOURCE_MODE;
const log = process.env.READING_SOURCE_LOG;
const original = globalThis.fetch;
const timeout = AbortSignal.timeout.bind(AbortSignal);
AbortSignal.timeout = ms => {
  appendFileSync(log, JSON.stringify({ timeout: ms }) + '\n');
  return timeout(ms);
};
globalThis.fetch = async (input, options) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (!['export.arxiv.org', 'api.openalex.org'].includes(url.hostname)) return original(input, options);
  if (!(options?.signal instanceof AbortSignal)) throw new Error('No request timeout signal');
  appendFileSync(log, JSON.stringify({ url: url.href, at: Date.now() }) + '\n');
  if (mode === 'http-error') return new Response('unavailable', { status: 503 });
  if (mode === 'network-error') throw new Error('fixture network failure');
  if (url.hostname === 'api.openalex.org') {
    if (url.pathname === '/works/W123' || url.pathname === '/works/W124') {
      return Response.json({ abstract_inverted_index: { z: [2, 0], a: [0, 1], b: [2] } });
    }
    throw new Error('Unexpected OpenAlex work: ' + url);
  }
  const ids = url.searchParams.get('id_list').split(',');
  if (mode === 'missing') ids.pop();
  const entries = ids.map(id => {
    const version = /v\d+$/.test(id) ? id : id + 'v2';
    return '<atom:entry><atom:id>https://arxiv.org/abs/' + version + '</atom:id>' +
      '<atom:summary>  ' + id + ' &amp; &#x3b1; &#60; math\n  $x^2$  </atom:summary></atom:entry>';
  });
  return new Response('<atom:feed xmlns:atom="http://www.w3.org/2005/Atom">' + entries.join('') + '</atom:feed>');
};
