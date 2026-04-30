/**
 * FILE D'ATTENTE OFFLINE — persistée en localStorage.
 *
 * Quand une requête mutante (POST/PUT/PATCH/DELETE) échoue parce que le backend
 * est injoignable, elle est sérialisée ici. Un worker démarré dans `main.ts`
 * draine la file dès le retour de connectivité, replayant chaque opération
 * vers le backend (la nouvelle DB recevra donc tout, même ce qui a été saisi
 * pendant la coupure).
 */

import api from './api';

const STORAGE_KEY = 'simas:offline-queue:v1';
const MAX_ATTEMPTS = 5;

export type HttpMethod = 'post' | 'put' | 'patch' | 'delete';

export interface QueuedRequest {
  id: string;
  endpoint: string;
  method: HttpMethod;
  payload: unknown;
  createdAt: number;
  attempts: number;
  lastAttemptAt: number | null;
  lastError: string | null;
}

function genId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function readQueue(): QueuedRequest[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: QueuedRequest[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(queue));
  } catch {
    /* quota dépassé : ignorer silencieusement */
  }
}

/** Empile une requête échouée pour rejeu ultérieur. Retourne l'ID interne. */
export function enqueue(method: HttpMethod, endpoint: string, payload: unknown): string {
  const queue = readQueue();
  const id = genId();
  queue.push({
    id,
    endpoint,
    method,
    payload,
    createdAt: Date.now(),
    attempts: 0,
    lastAttemptAt: null,
    lastError: null,
  });
  writeQueue(queue);
  return id;
}

/** Snapshot (lecture seule) de la file actuelle. */
export function peek(): QueuedRequest[] {
  return readQueue();
}

/** Nombre d'éléments en attente. */
export function size(): number {
  return readQueue().length;
}

/** Supprime un élément par ID. */
function remove(id: string): void {
  writeQueue(readQueue().filter((r) => r.id !== id));
}

/** Met à jour les compteurs d'erreur d'un élément. */
function bumpError(id: string, error: string): void {
  const queue = readQueue();
  const idx = queue.findIndex((r) => r.id === id);
  if (idx === -1) return;
  queue[idx].attempts += 1;
  queue[idx].lastAttemptAt = Date.now();
  queue[idx].lastError = error;
  writeQueue(queue);
}

let draining = false;

/**
 * Vide la file en rejouant chaque requête. Réservé au worker (main.ts).
 * Sans-op si la file est vide ou si un drain est déjà en cours.
 */
export async function drain(): Promise<{ drained: number; failed: number; remaining: number }> {
  if (draining) return { drained: 0, failed: 0, remaining: size() };
  draining = true;

  let drained = 0;
  let failed = 0;

  try {
    const queue = readQueue();
    for (const item of queue) {
      if (item.attempts >= MAX_ATTEMPTS) {
        // On laisse l'item dans la file pour audit, mais on n'y retouche plus.
        continue;
      }
      try {
        await (api as unknown as Record<HttpMethod, (url: string, data?: unknown) => Promise<unknown>>)[item.method](
          item.endpoint,
          item.payload,
        );
        remove(item.id);
        drained += 1;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erreur inconnue';
        bumpError(item.id, msg);
        failed += 1;
      }
    }
  } finally {
    draining = false;
  }

  return { drained, failed, remaining: size() };
}

/** Vide totalement la file (debug / reset utilisateur). */
export function clear(): void {
  writeQueue([]);
}
