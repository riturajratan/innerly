import {extendedText,loadExtendedCopy} from './extended-copy.mjs';

export const clerkLocaleTags={
 ar:'ar-SA',bn:'bn-IN',de:'de-DE',es:'es-ES',fr:'fr-FR',hi:'hi-IN',id:'id-ID',it:'it-IT',ja:'ja-JP',
 ko:'ko-KR',pt:'pt-BR',ru:'ru-RU',ta:'ta-IN',te:'te-IN',tr:'tr-TR',vi:'vi-VN',zh:'zh-CN',
};

export async function clerkLocalization(language){
 const tag=clerkLocaleTags[language];
 if(tag){
  const pack=await import(`./clerk-localizations/${tag}.mjs?v=4.28.0`).catch(()=>null);
  return pack?.[tag.replace('-','')];
 }
 if(language!=='mr'&&language!=='ur')return;
 if(!await loadExtendedCopy(language))return;
 const t=english=>extendedText(language,english);
 const welcome=t('Sign in to {{applicationName}}');
 const create=t('Create your account');
 const checkEmail={
  title:t('Check your email'),
  formTitle:t('Enter the verification code sent to your email'),
  resendButton:t('Resend code'),
 };
 return {
  locale:language==='mr'?'mr-IN':'ur-PK',
  dividerText:t('or'),
  formButtonPrimary:t('Continue'),
  formFieldLabel__emailAddress:t('Email address'),
  formFieldInputPlaceholder__emailAddress:t('Enter your email address'),
  formFieldLabel__firstName:t('First name'),
  formFieldLabel__lastName:t('Last name'),
  socialButtonsBlockButton:t('Continue with {{provider|titleize}}'),
  signIn:{
   start:{
    title:welcome,titleCombined:welcome,subtitle:t('Welcome back! Please sign in to continue'),
    actionLink:t('Sign up'),actionText:t('No account?'),
   },
   emailCode:checkEmail, emailCodeMfa:checkEmail,
   alternativeMethods:{title:t('Use another method')},
  },
  signUp:{
   start:{
    title:create,titleCombined:create,subtitle:t('Welcome! Please fill in the details to get started.'),
    actionLink:t('Sign in'),actionText:t('Already have an account?'),
   },
   emailCode:{...checkEmail,title:t('Verify your email')},
  },
 };
}
