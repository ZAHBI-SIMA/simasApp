import https from 'https';
import { logger } from '../../shared/logger';

const WA_API_URL    = process.env.WHATSAPP_API_URL ?? '';
const WA_TOKEN      = process.env.WHATSAPP_API_TOKEN ?? '';
const WA_PHONE_ID   = process.env.WHATSAPP_PHONE_NUMBER_ID ?? '';
const WA_FROM_NAME  = 'SIMAS Assurances';

// ─── Envoi HTTP bas niveau (pas de dépendance axios) ──────────────────────────

async function post(url: string, body: object): Promise<void> {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const parsed  = new URL(url);
    const options = {
      hostname: parsed.hostname,
      path:     parsed.pathname + parsed.search,
      method:   'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': `Bearer ${WA_TOKEN}`,
        'Content-Length': Buffer.byteLength(payload),
      },
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        if (res.statusCode && res.statusCode >= 400) {
          reject(new Error(`WhatsApp API ${res.statusCode}: ${data}`));
        } else {
          resolve();
        }
      });
    });
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

// Normalise un numéro CI → format E.164 sans le +
function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('225')) return digits;
  if (digits.length === 10) return `225${digits}`;
  return digits;
}

// ─── Templates texte WhatsApp ─────────────────────────────────────────────────

function reminderText(opts: {
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
  monthNumber: number;
  totalMonths: number;
}): string {
  return [
    `⏰ *SIMAS Assurances — Rappel de versement*`,
    ``,
    `Bonjour *${opts.name}*,`,
    ``,
    `Votre versement n° ${opts.monthNumber}/${opts.totalMonths} est attendu dans *7 jours* :`,
    `• Contrat : *${opts.contractNumber}*`,
    `• Montant : *${opts.amount} FCFA*`,
    `• Échéance : *${opts.dueDate}*`,
    ``,
    `Merci d'effectuer votre paiement avant le *5 du mois* pour maintenir votre couverture active.`,
    ``,
    `💬 Contact gestionnaire : *+225 27 21 25 00 00*`,
    `📧 contact@simassurance.com`,
  ].join('\n');
}

function suspensionText(opts: {
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
}): string {
  return [
    `⚠️ *SIMAS Assurances — Contrat suspendu*`,
    ``,
    `Bonjour *${opts.name}*,`,
    ``,
    `Nous n'avons pas reçu votre versement du *${opts.dueDate}*.`,
    `Votre contrat *${opts.contractNumber}* est temporairement *SUSPENDU*.`,
    ``,
    `• Montant en retard : *${opts.amount} FCFA*`,
    ``,
    `Pour réactiver votre couverture, contactez immédiatement votre gestionnaire :`,
    `📞 *+225 27 21 25 00 00*`,
    `📧 contact@simassurance.com`,
    `🕐 Lun.–Ven. : 8h–17h`,
    ``,
    `_SIMAS Assurances — Plateau, Abidjan_`,
  ].join('\n');
}

// ─── API publique ─────────────────────────────────────────────────────────────

async function sendTextMessage(to: string, text: string): Promise<void> {
  if (!WA_TOKEN || !WA_PHONE_ID) {
    logger.warn({ to }, 'WhatsApp non configuré — message ignoré');
    return;
  }
  const endpoint = WA_API_URL
    ? `${WA_API_URL}/${WA_PHONE_ID}/messages`
    : `https://graph.facebook.com/v19.0/${WA_PHONE_ID}/messages`;

  await post(endpoint, {
    messaging_product: 'whatsapp',
    recipient_type:    'individual',
    to:                normalizePhone(to),
    type:              'text',
    text:              { preview_url: false, body: text },
  });
}

export async function sendReminderWhatsApp(opts: {
  phone: string;
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
  monthNumber: number;
  totalMonths: number;
}) {
  try {
    await sendTextMessage(opts.phone, reminderText(opts));
    logger.info({ contractNumber: opts.contractNumber, phone: opts.phone }, 'WhatsApp de relance envoyé');
  } catch (err) {
    logger.error({ err, contractNumber: opts.contractNumber }, 'Échec envoi WhatsApp de relance');
    throw err;
  }
}

export async function sendSuspensionWhatsApp(opts: {
  phone: string;
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
}) {
  try {
    await sendTextMessage(opts.phone, suspensionText(opts));
    logger.info({ contractNumber: opts.contractNumber, phone: opts.phone }, 'WhatsApp de suspension envoyé');
  } catch (err) {
    logger.error({ err, contractNumber: opts.contractNumber }, 'Échec envoi WhatsApp de suspension');
    throw err;
  }
}
