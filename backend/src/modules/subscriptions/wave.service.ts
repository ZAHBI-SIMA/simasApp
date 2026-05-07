/**
 * Service Wave CI — création de sessions de paiement et vérification des webhooks.
 *
 * Doc API : https://docs.wave.com/business/api/
 *
 * Sécurité : la clé API et le secret HMAC sont chargés depuis ENV.
 * Les webhooks Wave envoient un header `Wave-Signature` au format :
 *   t=<timestamp_unix>,v1=<hmac_sha256_hex>
 * Le HMAC est calculé sur `<timestamp>.<raw_body>` avec WAVE_HMAC_SECRET.
 */

import crypto from 'crypto';
import { ENV } from '../../config/env';

interface CreateCheckoutSessionInput {
  amount: number;
  clientReference: string;     // ID interne (subscription.id)
  payerPhone?: string;         // Restreint le payeur à ce numéro Wave
  successUrl?: string;
  errorUrl?: string;
}

interface WaveCheckoutSession {
  id: string;                  // ID Wave (cs_xxx)
  wave_launch_url: string;     // URL à laquelle rediriger l'utilisateur
  amount: string;
  currency: string;
  status: string;
  client_reference: string;
  when_created: string;
}

export class WaveServiceError extends Error {
  constructor(message: string, public readonly status?: number, public readonly raw?: unknown) {
    super(message);
    this.name = 'WaveServiceError';
  }
}

function ensureConfigured() {
  if (!ENV.WAVE_API_KEY) {
    throw new WaveServiceError('WAVE_API_KEY manquante dans la configuration');
  }
}

/**
 * Crée une session Checkout Wave et retourne l'URL de redirection (wave_launch_url).
 */
export async function createCheckoutSession(
  input: CreateCheckoutSessionInput,
): Promise<WaveCheckoutSession> {
  ensureConfigured();

  const successUrl =
    input.successUrl ?? `${ENV.FRONTEND_URL}/souscription/confirmation?sub=${input.clientReference}`;
  const errorUrl =
    input.errorUrl ?? `${ENV.FRONTEND_URL}/souscription/echec?ref=${input.clientReference}`;

  const body: Record<string, unknown> = {
    amount: Math.round(input.amount).toString(),
    currency: 'XOF',
    success_url: successUrl,
    error_url: errorUrl,
    client_reference: input.clientReference,
  };

  if (input.payerPhone) {
    body.restrict_payer_mobile = normalizePhone(input.payerPhone);
  }

  const url = `${ENV.WAVE_API_URL}/checkout/sessions`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${ENV.WAVE_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': input.clientReference, // évite les doubles charges
    },
    body: JSON.stringify(body),
  });

  const text = await response.text();
  let parsed: any = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    /* corps non-JSON */
  }

  if (!response.ok) {
    throw new WaveServiceError(
      `Wave API a retourné ${response.status}: ${parsed?.message ?? text}`,
      response.status,
      parsed ?? text,
    );
  }

  if (!parsed?.wave_launch_url || !parsed?.id) {
    throw new WaveServiceError('Réponse Wave incomplète', response.status, parsed);
  }

  return parsed as WaveCheckoutSession;
}

/**
 * Vérifie la signature d'un webhook Wave.
 * @param rawBody Corps brut de la requête (string ou Buffer) — PAS le JSON parsé.
 * @param signatureHeader Valeur du header `Wave-Signature`.
 * @param toleranceSeconds Tolérance d'horodatage anti-rejeu (défaut 5 min).
 */
export function verifyWebhookSignature(
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  toleranceSeconds = 300,
): boolean {
  if (!ENV.WAVE_HMAC_SECRET || !signatureHeader) return false;

  const parts = signatureHeader.split(',').reduce<Record<string, string>>((acc, p) => {
    const [k, v] = p.split('=');
    if (k && v) acc[k.trim()] = v.trim();
    return acc;
  }, {});

  const timestamp = parts.t;
  const expectedSig = parts.v1;
  if (!timestamp || !expectedSig) return false;

  const now = Math.floor(Date.now() / 1000);
  const ts = parseInt(timestamp, 10);
  if (Number.isNaN(ts) || Math.abs(now - ts) > toleranceSeconds) return false;

  const bodyString = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');
  const payload = `${timestamp}.${bodyString}`;
  const computed = crypto
    .createHmac('sha256', ENV.WAVE_HMAC_SECRET)
    .update(payload)
    .digest('hex');

  // Comparaison à temps constant
  const a = Buffer.from(computed, 'hex');
  const b = Buffer.from(expectedSig, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Format Wave : numéro local CI sans indicatif (8 chiffres) ou +225XXXXXXXX.
 * On normalise vers +225XXXXXXXX.
 */
function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('225')) return `+${digits}`;
  if (digits.length === 10) return `+225${digits}`;
  if (digits.length === 8) return `+225${digits}`;
  return phone.startsWith('+') ? phone : `+${digits}`;
}
