// Aviso por e-mail para a India pelo FormSubmit (formsubmit.co), o mesmo
// serviço que já entrega os formulários do Café e das Aulas em EMAIL_INSCRICOES.
// Não precisa de chave: funciona assim que o e-mail de destino foi ativado no
// FormSubmit (já está, por causa do Café/Aulas).
//
// É sempre "melhor esforço": nunca lança erro nem trava a página. O dado
// principal já está salvo no Supabase e aparece no painel do Admin.
import { EMAIL_INSCRICOES } from './site-config.js';

export async function avisarPorEmail(assunto, campos) {
  if (!EMAIL_INSCRICOES) return false;
  const fd = new FormData();
  fd.append('_subject', assunto);
  fd.append('_template', 'table');
  fd.append('_captcha', 'false');
  Object.entries(campos).forEach(([k, v]) => fd.append(k, v == null || v === '' ? '—' : String(v)));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const resp = await fetch(`https://formsubmit.co/ajax/${EMAIL_INSCRICOES}`, {
      method: 'POST', headers: { Accept: 'application/json' }, body: fd, signal: ctrl.signal,
    });
    const dados = await resp.json().catch(() => ({}));
    if (!resp.ok || String(dados.success) !== 'true') throw new Error(dados.message || `HTTP ${resp.status}`);
    return true;
  } catch (err) {
    console.warn('Aviso por e-mail (FormSubmit) não enviado:', err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}
