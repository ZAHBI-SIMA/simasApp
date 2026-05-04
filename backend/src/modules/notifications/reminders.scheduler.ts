import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { logger } from '../../shared/logger';
import { sendReminderEmail, sendSuspensionEmail } from './email.service';
import { sendReminderWhatsApp, sendSuspensionWhatsApp } from './whatsapp.service';

const prisma = new PrismaClient();

// ─── Formatage ─────────────────────────────────────────────────────────────────

function fmt(amount: number | bigint): string {
  return Number(amount).toLocaleString('fr-FR');
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

// ─── Job 1 : Relances J-7 ─────────────────────────────────────────────────────
// Envoie un rappel à tous les souscripteurs dont une échéance tombe dans 7 jours
// et qui n'ont pas encore reçu de relance pour cette échéance.

async function sendWeeklyReminders(): Promise<void> {
  const now      = new Date();
  const in7Days  = new Date(now.getTime() + 7 * 24 * 3600 * 1000);

  // Fenêtre : due date entre demain et dans 7 jours (on inclut le J-7 exact)
  const windowStart = new Date(now);
  windowStart.setHours(0, 0, 0, 0);
  const windowEnd   = new Date(in7Days);
  windowEnd.setHours(23, 59, 59, 999);

  const schedules = await prisma.installmentSchedule.findMany({
    where: {
      status:          'PENDING',
      dueDate:         { gte: windowStart, lte: windowEnd },
      reminderSentAt:  null,           // Pas encore relancé pour cette échéance
      subscription: {
        status: 'ACTIVE',
        paymentMode: 'installment',
      },
    },
    include: {
      subscription: {
        include: { client: true },
      },
    },
  });

  logger.info({ count: schedules.length }, '[Relances J-7] Échéances trouvées');

  for (const schedule of schedules) {
    const sub    = schedule.subscription;
    const client = sub.client;
    if (!client) continue;

    const name           = client.fullName;
    const contractNumber = sub.contractNumber ?? `DRAFT-${sub.id.slice(0, 8)}`;
    const dueDate        = fmtDate(schedule.dueDate);
    const amount         = fmt(schedule.amount);
    const monthNumber    = schedule.monthNumber;
    const totalMonths    = sub.installmentCount ?? 1;

    const errors: string[] = [];

    // ── Email ──
    if (client.notifEmail && client.email) {
      try {
        await sendReminderEmail({
          to: client.email,
          name, contractNumber, dueDate, amount, monthNumber, totalMonths,
        });
      } catch (e) {
        errors.push('email');
        logger.error({ e, subscriptionId: sub.id }, 'Échec email relance J-7');
      }
    }

    // ── WhatsApp ──
    if (client.notifWhatsapp) {
      try {
        await sendReminderWhatsApp({
          phone: client.phone,
          name, contractNumber, dueDate, amount, monthNumber, totalMonths,
        });
      } catch (e) {
        errors.push('whatsapp');
        logger.error({ e, subscriptionId: sub.id }, 'Échec WhatsApp relance J-7');
      }
    }

    // Marquer même si une notification a échoué (évite les boucles infinies)
    await prisma.installmentSchedule.update({
      where: { id: schedule.id },
      data:  { reminderSentAt: new Date() },
    });

    // Journaliser dans ClientNotification
    await prisma.clientNotification.createMany({
      data: [
        ...(client.notifEmail && client.email
          ? [{
              clientId: client.id,
              channel:  'EMAIL' as const,
              subject:  `Rappel versement — ${contractNumber}`,
              content:  `Rappel J-7 : versement de ${amount} FCFA le ${dueDate}`,
              sentAt:   errors.includes('email') ? null : new Date(),
              status:   errors.includes('email') ? 'failed' : 'sent',
            }]
          : []),
        ...(client.notifWhatsapp
          ? [{
              clientId: client.id,
              channel:  'WHATSAPP' as const,
              subject:  null,
              content:  `Rappel WhatsApp J-7 : versement de ${amount} FCFA le ${dueDate}`,
              sentAt:   errors.includes('whatsapp') ? null : new Date(),
              status:   errors.includes('whatsapp') ? 'failed' : 'sent',
            }]
          : []),
      ],
    });
  }

  logger.info({ count: schedules.length }, '[Relances J-7] Traitement terminé');
}

// ─── Job 2 : Suspensions J+1 ──────────────────────────────────────────────────
// Vérifie les échéances passées non réglées → suspend le contrat + notifie.

async function processSuspensions(): Promise<void> {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(23, 59, 59, 999);

  const overdueSchedules = await prisma.installmentSchedule.findMany({
    where: {
      status:           'PENDING',
      dueDate:          { lte: yesterday },
      suspensionSentAt: null,
      subscription: {
        status:      'ACTIVE',
        paymentMode: 'installment',
      },
    },
    include: {
      subscription: {
        include: { client: true },
      },
    },
  });

  logger.info({ count: overdueSchedules.length }, '[Suspensions] Échéances dépassées trouvées');

  for (const schedule of overdueSchedules) {
    const sub    = schedule.subscription;
    const client = sub.client;
    if (!client) continue;

    const name           = client.fullName;
    const contractNumber = sub.contractNumber ?? `DRAFT-${sub.id.slice(0, 8)}`;
    const dueDate        = fmtDate(schedule.dueDate);
    const amount         = fmt(schedule.amount);

    const errors: string[] = [];

    // ── Email de suspension ──
    if (client.notifEmail && client.email) {
      try {
        await sendSuspensionEmail({ to: client.email, name, contractNumber, dueDate, amount });
      } catch (e) {
        errors.push('email');
        logger.error({ e, subscriptionId: sub.id }, 'Échec email suspension');
      }
    }

    // ── WhatsApp de suspension ──
    if (client.notifWhatsapp) {
      try {
        await sendSuspensionWhatsApp({ phone: client.phone, name, contractNumber, dueDate, amount });
      } catch (e) {
        errors.push('whatsapp');
        logger.error({ e, subscriptionId: sub.id }, 'Échec WhatsApp suspension');
      }
    }

    // Mettre à jour le statut de l'échéance → OVERDUE
    await prisma.installmentSchedule.update({
      where: { id: schedule.id },
      data: {
        status:           'OVERDUE',
        suspensionSentAt: new Date(),
      },
    });

    // Suspendre le contrat (seulement si pas déjà suspendu)
    await prisma.subscription.update({
      where: { id: sub.id },
      data:  { status: 'SUSPENDED' },
    });

    // Journaliser
    await prisma.clientNotification.createMany({
      data: [
        ...(client.notifEmail && client.email
          ? [{
              clientId: client.id,
              channel:  'EMAIL' as const,
              subject:  `Contrat suspendu — ${contractNumber}`,
              content:  `Votre contrat ${contractNumber} a été suspendu pour non-paiement du ${dueDate}.`,
              sentAt:   errors.includes('email') ? null : new Date(),
              status:   errors.includes('email') ? 'failed' : 'sent',
            }]
          : []),
        ...(client.notifWhatsapp
          ? [{
              clientId: client.id,
              channel:  'WHATSAPP' as const,
              subject:  null,
              content:  `WhatsApp suspension : contrat ${contractNumber} suspendu — versement ${amount} FCFA du ${dueDate} non reçu.`,
              sentAt:   errors.includes('whatsapp') ? null : new Date(),
              status:   errors.includes('whatsapp') ? 'failed' : 'sent',
            }]
          : []),
      ],
    });

    logger.info(
      { subscriptionId: sub.id, contractNumber },
      '[Suspensions] Contrat suspendu et notifications envoyées',
    );
  }

  logger.info({ count: overdueSchedules.length }, '[Suspensions] Traitement terminé');
}

// ─── Lancement du scheduler ───────────────────────────────────────────────────

export function startRemindersScheduler(): void {
  // Tous les jours à 08h00 (heure de Côte d'Ivoire = UTC+0 en hiver)
  // Relances J-7
  cron.schedule('0 8 * * *', async () => {
    logger.info('[Cron] Démarrage job relances J-7');
    try {
      await sendWeeklyReminders();
    } catch (err) {
      logger.error({ err }, '[Cron] Erreur job relances J-7');
    }
  }, { timezone: 'Africa/Abidjan' });

  // Tous les jours à 09h00 — vérification suspensions
  cron.schedule('0 9 * * *', async () => {
    logger.info('[Cron] Démarrage job suspensions');
    try {
      await processSuspensions();
    } catch (err) {
      logger.error({ err }, '[Cron] Erreur job suspensions');
    }
  }, { timezone: 'Africa/Abidjan' });

  logger.info('[Cron] Scheduler de relances démarré (08h relances · 09h suspensions)');
}
