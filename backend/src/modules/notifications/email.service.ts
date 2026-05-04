import nodemailer from 'nodemailer';
import { logger } from '../../shared/logger';

const FROM = process.env.EMAIL_FROM ?? 'no-reply@simassurance.com';

function createTransport() {
  if (process.env.SENDGRID_API_KEY) {
    return nodemailer.createTransport({
      host: 'smtp.sendgrid.net',
      port: 587,
      auth: { user: 'apikey', pass: process.env.SENDGRID_API_KEY },
    });
  }
  // SMTP générique (dev ou autre provider)
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? 'smtp.mailtrap.io',
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: {
      user: process.env.SMTP_USER ?? '',
      pass: process.env.SMTP_PASS ?? '',
    },
  });
}

const transport = createTransport();

// ─── Templates ────────────────────────────────────────────────────────────────

function reminderHtml(opts: {
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
  monthNumber: number;
  totalMonths: number;
}) {
  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#F0FDFA;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#F0FDFA;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08);">
        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#0f766e,#14B8A6);padding:32px 40px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;letter-spacing:-.5px;">SIMAS Assurances</h1>
          <p style="color:rgba(255,255,255,.8);margin:6px 0 0;font-size:14px;">Votre partenaire assurance en Côte d'Ivoire</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:40px;">
          <h2 style="color:#0f172a;font-size:20px;margin:0 0 16px;">⏰ Rappel de versement — Échéance dans 7 jours</h2>
          <p style="color:#475569;line-height:1.6;margin:0 0 24px;">
            Bonjour <strong>${opts.name}</strong>,<br/><br/>
            Nous vous rappelons qu'un versement est attendu dans <strong>7 jours</strong>
            pour votre contrat d'assurance <strong>${opts.contractNumber}</strong>.
          </p>

          <!-- Encart montant -->
          <table width="100%" style="background:#F0FDFA;border:2px solid #99F6E4;border-radius:12px;margin-bottom:24px;">
            <tr><td style="padding:24px;">
              <p style="margin:0 0 8px;color:#0f766e;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;">Détail du versement</p>
              <p style="margin:0 0 4px;color:#0f172a;font-size:28px;font-weight:800;">${opts.amount} FCFA</p>
              <p style="margin:0;color:#64748b;font-size:14px;">Échéance : <strong>${opts.dueDate}</strong></p>
              <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Mensualité ${opts.monthNumber} / ${opts.totalMonths}</p>
            </td></tr>
          </table>

          <p style="color:#475569;line-height:1.6;margin:0 0 24px;">
            Merci d'effectuer votre paiement avant le <strong>5 du mois</strong>
            pour maintenir votre contrat actif. Passé ce délai, votre couverture sera
            <strong style="color:#DC2626;">temporairement suspendue</strong>.
          </p>

          <div style="background:#FFF7ED;border:1px solid #FED7AA;border-radius:10px;padding:16px;margin-bottom:32px;">
            <p style="margin:0;color:#92400E;font-size:13px;line-height:1.5;">
              💡 <strong>Comment payer ?</strong> Effectuez votre versement via Wave CI
              au numéro enregistré, puis contactez votre gestionnaire pour confirmation.
            </p>
          </div>

          <p style="color:#94A3B8;font-size:12px;line-height:1.5;margin:0;">
            Des questions ? Contactez-nous au <strong>+225 27 21 25 00 00</strong>
            ou à <a href="mailto:contact@simassurance.com" style="color:#14B8A6;">contact@simassurance.com</a>.
          </p>
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#F8FAFC;padding:20px 40px;text-align:center;border-top:1px solid #E2E8F0;">
          <p style="margin:0;color:#94A3B8;font-size:12px;">
            SIMAS Assurances — Plateau, Abidjan — Côte d'Ivoire<br/>
            Lun.–Ven. : 8h–17h · <a href="https://simassurance.com" style="color:#14B8A6;">simassurance.com</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function suspensionHtml(opts: {
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
}) {
  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#FEF2F2;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#FEF2F2;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08);">
        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#DC2626,#991B1B);padding:32px 40px;text-align:center;">
          <h1 style="color:white;margin:0;font-size:24px;letter-spacing:-.5px;">SIMAS Assurances</h1>
          <p style="color:rgba(255,255,255,.8);margin:6px 0 0;font-size:14px;">Notification importante</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="padding:40px;">
          <h2 style="color:#DC2626;font-size:20px;margin:0 0 16px;">⚠️ Votre contrat est temporairement suspendu</h2>
          <p style="color:#475569;line-height:1.6;margin:0 0 24px;">
            Bonjour <strong>${opts.name}</strong>,<br/><br/>
            Nous n'avons pas reçu votre versement du <strong>${opts.dueDate}</strong>
            pour votre contrat <strong>${opts.contractNumber}</strong>.
            En conséquence, votre couverture a été <strong style="color:#DC2626;">temporairement suspendue</strong>.
          </p>

          <!-- Encart montant -->
          <table width="100%" style="background:#FEF2F2;border:2px solid #FECACA;border-radius:12px;margin-bottom:24px;">
            <tr><td style="padding:24px;">
              <p style="margin:0 0 8px;color:#DC2626;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;">Versement en retard</p>
              <p style="margin:0 0 4px;color:#0f172a;font-size:28px;font-weight:800;">${opts.amount} FCFA</p>
              <p style="margin:0;color:#64748b;font-size:14px;">Échéance dépassée : <strong>${opts.dueDate}</strong></p>
            </td></tr>
          </table>

          <p style="color:#475569;line-height:1.6;margin:0 0 24px;">
            Pour <strong>réactiver immédiatement</strong> votre couverture,
            veuillez régulariser votre situation en contactant votre gestionnaire
            dès que possible.
          </p>

          <!-- Contacts -->
          <table width="100%" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;margin-bottom:32px;">
            <tr><td style="padding:20px;">
              <p style="margin:0 0 12px;color:#0f172a;font-weight:700;font-size:14px;">📞 Contactez votre gestionnaire</p>
              <p style="margin:0 0 6px;color:#475569;font-size:13px;">Téléphone : <strong>+225 27 21 25 00 00</strong></p>
              <p style="margin:0 0 6px;color:#475569;font-size:13px;">Email : <strong>contact@simassurance.com</strong></p>
              <p style="margin:0;color:#475569;font-size:13px;">Horaires : Lun.–Ven. 8h–17h</p>
            </td></tr>
          </table>

          <p style="color:#94A3B8;font-size:12px;line-height:1.5;margin:0;">
            Ce message a été généré automatiquement. La suspension sera levée dès
            réception de votre règlement.
          </p>
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#F8FAFC;padding:20px 40px;text-align:center;border-top:1px solid #E2E8F0;">
          <p style="margin:0;color:#94A3B8;font-size:12px;">
            SIMAS Assurances — Plateau, Abidjan — Côte d'Ivoire
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ─── API publique ─────────────────────────────────────────────────────────────

export async function sendReminderEmail(opts: {
  to: string;
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
  monthNumber: number;
  totalMonths: number;
}) {
  try {
    await transport.sendMail({
      from: `"SIMAS Assurances" <${FROM}>`,
      to: opts.to,
      subject: `⏰ Rappel versement — ${opts.contractNumber} — Échéance le ${opts.dueDate}`,
      html: reminderHtml(opts),
    });
    logger.info({ contractNumber: opts.contractNumber, to: opts.to }, 'Email de relance envoyé');
  } catch (err) {
    logger.error({ err, contractNumber: opts.contractNumber }, 'Échec envoi email de relance');
    throw err;
  }
}

export async function sendSuspensionEmail(opts: {
  to: string;
  name: string;
  contractNumber: string;
  dueDate: string;
  amount: string;
}) {
  try {
    await transport.sendMail({
      from: `"SIMAS Assurances" <${FROM}>`,
      to: opts.to,
      subject: `⚠️ Contrat suspendu — ${opts.contractNumber}`,
      html: suspensionHtml(opts),
    });
    logger.info({ contractNumber: opts.contractNumber, to: opts.to }, 'Email de suspension envoyé');
  } catch (err) {
    logger.error({ err, contractNumber: opts.contractNumber }, 'Échec envoi email de suspension');
    throw err;
  }
}
