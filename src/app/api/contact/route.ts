import { NextResponse } from 'next/server';
import { lireErreurs, schemaContact } from '@/lib/contact';

const FENETRE = 10 * 60 * 1000;
const MAXIMUM = 5;
// Compteur en mémoire : suffisant contre les envois répétés, il repart à zéro avec le serveur.
const envois = new Map<string, number[]>();

function tropDEnvois(ip: string) {
  const maintenant = Date.now();
  for (const [cle, dates] of envois) if (dates.every((d) => maintenant - d > FENETRE)) envois.delete(cle);
  const recents = (envois.get(ip) ?? []).filter((d) => maintenant - d < FENETRE);
  if (recents.length >= MAXIMUM) return true;
  envois.set(ip, [...recents, maintenant]);
  return false;
}

const refus = (message: string, status: number, erreurs?: object) =>
  NextResponse.json({ message, erreurs }, { status });

export async function POST(requete: Request) {
  const origine = requete.headers.get('origin');
  if (origine && URL.parse(origine)?.host !== requete.headers.get('host')) return refus('Envoi refusé.', 403);

  const brut = await requete.text();
  if (brut.length > 20_000) return refus('Le message est trop long.', 413);
  let donnees: unknown;
  try {
    donnees = JSON.parse(brut);
  } catch {
    return refus('Le message est illisible.', 400);
  }

  const lecture = schemaContact.safeParse(donnees);
  if (!lecture.success) return refus('Vérifiez les champs signalés.', 400, lireErreurs(lecture.error));
  const { nom, email, projet, site } = lecture.data;
  if (site) return NextResponse.json({ ok: true }); // robot : on ne lui dit rien

  const { RESEND_API_KEY: cle, CONTACT_EMAIL: destinataire } = process.env;
  if (!cle || !destinataire) return refus('L’envoi n’est pas encore branché. Votre message n’est pas parti.', 503);

  const ip = requete.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'inconnue';
  if (tropDEnvois(ip)) return refus('Vous avez envoyé plusieurs messages. Réessayez dans dix minutes.', 429);

  try {
    const reponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_EXPEDITEUR || 'TeneLab <onboarding@resend.dev>',
        to: [destinataire],
        reply_to: email,
        subject: `Nouveau message de ${nom.replace(/\s+/g, ' ')}`,
        text: `${nom}\n${email}\n\n${projet}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!reponse.ok) throw new Error(`Resend a répondu ${reponse.status}`);
  } catch (e) {
    console.error('Contact :', e instanceof Error ? e.message : e);
    return refus('Le message n’est pas parti. Réessayez dans un instant.', 502);
  }
  return NextResponse.json({ ok: true });
}
