// Isolated workerd test only. Never send synthetic requests to external services.
import {createApp} from '../worker/app.mjs';
export default createApp({fetcher: async (url, {body}) => {
  if (url !== 'https://challenges.cloudflare.com/turnstile/v0/siteverify') throw new Error('unexpected outbound request');
  return Response.json({
    success:body.get('response')==='local-token' && body.get('secret')==='local-fixture',
    hostname:'127.0.0.1', action:'feedback',
  });
}});
