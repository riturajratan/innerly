import { environment } from './helpers.mjs';
export function feedbackEnvironment(){
  return {...environment(), TURNSTILE_SITE_KEY:'fixture-public', TURNSTILE_SECRET_KEY:'fixture-secret'};
}
export async function verifyFixture(url, options){
  if(url!=='https://challenges.cloudflare.com/turnstile/v0/siteverify') throw new Error('unexpected outbound request');
  return Response.json({success:options.body.get('response')==='fixture-token',hostname:'knowyourmind.ai',action:'feedback'});
}
