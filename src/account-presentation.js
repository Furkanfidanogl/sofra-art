import { escapeHTML as esc } from './demo-store.js';

export function firstName(displayName, fallback = 'Misafir') {
  const name = String(displayName || '').trim().split(/\s+/u)[0];
  if (!name) return fallback;
  const [first, ...rest] = Array.from(name.toLocaleLowerCase('tr-TR'));
  return (first.toLocaleUpperCase('tr-TR') + rest.join('')).slice(0, 32);
}

export function accountPresentation({ user, loading },lang='tr') {
  if (user) return { label: firstName(user.displayName, lang==='en'?'My account':'Hesabım'), loading: false };
  if (loading) return { label: '', loading: true };
  return { label: 'İçeri buyur', loading: false };
}

export function commentNickname(user) {
  return user?.displayName ? firstName(user.displayName, '') : '';
}

export function accountGreeting(user,lang='tr') {
  if(lang==='en'){
    if(!user)return 'Explore the art, put on some music and take a moment for yourself. No account needed.';
    const name=firstName(user.displayName,'');
    return name?'Welcome to Sofra, '+name+'.':'Welcome to Sofra.';
  }
  if (!user) return 'Görselleri keşfet, müziğini aç, biraz kendinle kal. Gezinmek için hesap açman gerekmiyor.';
  const name = firstName(user.displayName, '');
  return name ? `${name}, Sofra’ya hoş geldin.` : 'Sofra’ya hoş geldin.';
}

export function accountIdentityNote(user,lang='tr') {
  if (!user) return '';
  const email = typeof user.email === 'string' ? user.email.trim() : '';
  if(lang==='en')return email?'Connected with Google · '+email:'Connected with Google';
  return email ? `Google ile bağlı · ${email}` : 'Google ile bağlı';
}

export function accountButtonsHTML({ user, pending, authConfigured, isAdmin, googleBusy = false, lang = "tr" }) {
  if (user) {
    return `${isAdmin ? `<button class="btn btn-primary" data-action="admin">${lang==='en'?'Administration':'Yönetim masasına geç'}</button>` : ''}<button class="btn" data-action="signout" ${pending ? 'disabled' : ''}>${lang==='en'?(pending?'Signing out…':'Sign out'):pending ? 'Çıkış yapılıyor…' : 'Hesabımdan çık'}</button>`;
  }
  const label = lang==='en'?(googleBusy?'Continue in the Google window…':pending?'One moment…':'Connect with Google'):googleBusy ? 'Google penceresinde devam et…' : pending ? 'Birazdan buradayız…' : 'Google ile bağlan';
  return `<button class="google-button" type="button" data-action="google" ${!authConfigured || pending ? 'disabled' : ''} aria-busy="${googleBusy}"><span class="google-g" aria-hidden="true">G</span>${esc(label)}</button>`;
}
