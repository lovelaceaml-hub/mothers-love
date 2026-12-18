'use client';

import { useMemo, useRef, useEffect, type CSSProperties } from 'react';

import { EXPRESSIONS, expressionById } from '@/lib/catalog';

import {
  adaptGardenDecoration,
  detailTierFor,
  entryTreatmentFor,
  GARDEN_POOL_CAP,
  isNewestGardenCard,
  newestGardenId,
  selectFairGarden,
  type GardenDecoration,
  type GardenDecorationLevel,
  type GardenEntryTreatment,
  type GardenRecognition,
} from './model';

import styles from './Garden.module.css';

const GARDEN_LAYOUTS = [
  { left: 16, top: 25, rotation: -7, delay: -1.2, duration: 15 },
  { left: 40, top: 29, rotation: 6, delay: -4.1, duration: 17 },
  { left: 77, top: 22, rotation: -3, delay: -6.4, duration: 14 },
  { left: 68, top: 70, rotation: 8, delay: -2.8, duration: 18 },
  { left: 24, top: 74, rotation: -5, delay: -8.2, duration: 16 },
  { left: 50, top: 77, rotation: 3, delay: -10.1, duration: 19 },
  { left: 9, top: 53, rotation: 4, delay: -5.2, duration: 16 },
  { left: 90, top: 52, rotation: -8, delay: -7.7, duration: 18 },
  { left: 34, top: 54, rotation: 10, delay: -3.5, duration: 15 },
  { left: 58, top: 47, rotation: -10, delay: -9.6, duration: 17 },
  { left: 13, top: 86, rotation: 7, delay: -11.5, duration: 19 },
  { left: 87, top: 84, rotation: -4, delay: -12.6, duration: 16 },
] as const;

const BUDS = [
  { rotation: -16, delay: '-0.7s' },
  { rotation: -7, delay: '-1.8s' },
  { rotation: 4, delay: '-3.1s' },
  { rotation: 12, delay: '-2.4s' },
  { rotation: 20, delay: '-4.2s' },
  { rotation: -23, delay: '-3.7s' },
  { rotation: 27, delay: '-1.2s' },
  { rotation: -2, delay: '-4.8s' },
  { rotation: 8, delay: '-2.9s' },
] as const;

function primaryColor(record: GardenRecognition): string {
  return expressionById(record.expressionIds[0] ?? 1)?.color ?? EXPRESSIONS[0].color;
}

function gardenCardSize(record: GardenRecognition, fresh: boolean): number {
  const tier = detailTierFor(record);
  const base = tier === 'compact' ? 16.4 : tier === 'standard' ? 18.2 : 20.1;
  return base + (fresh ? 4.1 : 0);
}

type GardenTempo = 'calm' | 'standard' | 'lively';
type GardenMotion = 'still' | 'calm' | 'standard' | 'lively';

function tempoTiming(tempo: GardenTempo): { cardMultiplier: number; sparkleDuration: string; backgroundDuration: string; budDuration: string } {
  if (tempo === 'calm') return { cardMultiplier: 1.55, sparkleDuration: '10s', backgroundDuration: '24s', budDuration: '8.5s' };
  if (tempo === 'lively') return { cardMultiplier: 0.56, sparkleDuration: '3.8s', backgroundDuration: '9s', budDuration: '3.4s' };
  return { cardMultiplier: 1, sparkleDuration: '6.5s', backgroundDuration: '16s', budDuration: '5.5s' };
}

function cardStyle(
  record: GardenRecognition,
  index: number,
  records: readonly GardenRecognition[],
  nowMs: number,
  tempo: GardenTempo,
  introducedAtMs?: number,
): CSSProperties {
  const layout = GARDEN_LAYOUTS[index % GARDEN_LAYOUTS.length];
  const fresh = isNewestGardenCard(record, records, nowMs, introducedAtMs);
  return {
    '--garden-left': `${layout.left}%`,
    '--garden-top': `${layout.top}%`,
    '--garden-rotation': `${layout.rotation}deg`,
    '--garden-delay': `${layout.delay}s`,
    '--garden-drift-duration': `${layout.duration * tempoTiming(tempo).cardMultiplier}s`,
    '--garden-card-size': `${gardenCardSize(record, fresh)}vw`,
    '--garden-accent': primaryColor(record),
  } as CSSProperties;
}

function sharedExpression(left: GardenRecognition, right: GardenRecognition): number | null {
  return left.expressionIds.find((id) => right.expressionIds.includes(id)) ?? null;
}

function safeClassName(className: string | undefined): string {
  return className ? ` ${className}` : '';
}

const FULL_MESSAGE_STYLE: CSSProperties = {
  display: 'block',
  minHeight: 0,
  flexShrink: 1,
  overflowY: 'auto',
  overflowWrap: 'anywhere',
  whiteSpace: 'pre-wrap',
  WebkitLineClamp: 'unset',
};

function CompleteGardenMessage({ message, still }: { message: string; still: boolean }) {
  const viewport = useRef<HTMLParagraphElement>(null);
  const content = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = viewport.current;
    const text = content.current;
    if (!node || !text) return;
    const measure = () => {
      const overflow = Math.max(0, text.scrollHeight - node.clientHeight);
      node.style.setProperty('--message-travel', `${overflow}px`);
      node.style.setProperty('--message-read-duration', `${Math.max(18, message.length / 18)}s`);
      node.dataset.scrolling = overflow > 2 && !still ? 'true' : 'false';
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    observer.observe(text);
    measure();
    return () => observer.disconnect();
  }, [message, still]);
  return <p ref={viewport} className={styles.message} style={FULL_MESSAGE_STYLE} data-message-complete="true"><span ref={content} className={styles.messageContent}>{message}</span></p>;
}

export interface GardenCardProps {
  record: GardenRecognition;
  records?: readonly GardenRecognition[];
  index?: number;
  nowMs?: number;
  introducedAtMs?: number;
  treatment?: GardenEntryTreatment;
  tempo?: GardenTempo;
  reducedMotion?: boolean;
  showTrail?: boolean;
}

export function GardenCard({
  record,
  records = [record],
  index = 0,
  nowMs = 0,
  introducedAtMs,
  treatment = entryTreatmentFor(index),
  tempo = 'standard',
  reducedMotion = false,
  showTrail = true,
}: GardenCardProps) {
  const detail = detailTierFor(record);
  const fresh = isNewestGardenCard(record, records, nowMs, introducedAtMs);
  return (
    <div
      className={`${styles.cardSlot} ${fresh ? styles.freshCard : ''}`}
      style={cardStyle(record, index, records, nowMs, tempo, introducedAtMs)}
      data-testid="garden-card-slot"
      data-fresh={fresh ? 'true' : 'false'}
      data-detail-tier={detail}
      data-entry-treatment={treatment}
    >
      <div className={`${styles.cardMotion} ${reducedMotion ? styles.reducedMotion : ''} ${styles[`entry${treatment[0].toUpperCase()}${treatment.slice(1)}`]}`}>
        {showTrail ? <span className={styles.cardTrail} aria-hidden="true" /> : null}
        <article className={`${styles.card} ${styles[`${detail}Card`]}`} data-testid="garden-card" data-fresh={fresh ? 'true' : 'false'} data-detail-tier={detail}>
          {fresh ? <span className={styles.newLabel}>New recognition</span> : null}
          <p className={styles.recipientLabel}>THANK YOU,</p>
          <h3>{record.recipient}</h3>
          <div className={styles.expressionList} aria-label="Expressions selected">
            {record.expressionIds.map((id) => (
              <span
                className={styles.expressionChip}
                key={id}
                style={{ backgroundColor: expressionById(id)?.color ?? EXPRESSIONS[0].color }}
                title={expressionById(id)?.phrase ?? `Expression ${id}`}
              >
                #{id}
              </span>
            ))}
          </div>
          <CompleteGardenMessage message={record.message} still={reducedMotion} />
        </article>
      </div>
    </div>
  );
}

export interface GardenSceneProps {
  records: readonly GardenRecognition[];
  amount?: 'all-active' | number;
  nowMs?: number;
  introducedAt?: Record<string, number>;
  decoration?: GardenDecorationLevel;
  tempo?: GardenTempo;
  motion?: GardenMotion;
  requestedDecoration?: GardenDecoration;
  reducedMotion?: boolean;
  className?: string;
}

export function GardenScene({
  records,
  amount = 'all-active',
  nowMs = 0,
  introducedAt,
  decoration = 'full',
  tempo = 'standard',
  motion = 'standard',
  requestedDecoration,
  reducedMotion = false,
  className,
}: GardenSceneProps) {
  const visibleRecords = useMemo(() => selectFairGarden(records, amount), [amount, records]);
  const effects = adaptGardenDecoration(decoration, requestedDecoration);
  const newestId = newestGardenId(visibleRecords);
  const timing = tempoTiming(tempo);
  const connections = visibleRecords.flatMap((left, leftIndex) => visibleRecords.slice(leftIndex + 1).flatMap((right, rightIndex) => {
    const expressionId = sharedExpression(left, right);
    if (expressionId === null) return [];
    return [{ leftIndex, rightIndex: leftIndex + rightIndex + 1, expressionId }];
  }));
  return (
    <section
      className={`${styles.scene}${safeClassName(className)} ${reducedMotion ? styles.reducedMotion : ''}`}
      aria-label="Recognition Garden"
      data-testid="recognition-garden"
      data-garden-count={visibleRecords.length}
      data-garden-cap={GARDEN_POOL_CAP}
      data-decoration={decoration}
      data-tempo={tempo}
      data-newest-id={newestId ?? ''}
      data-motion={motion}
      style={{
        '--garden-sparkle-duration': timing.sparkleDuration,
        '--garden-background-duration': timing.backgroundDuration,
        '--garden-bud-duration': timing.budDuration,
      } as CSSProperties}
    >
      <div className={styles.board} data-testid="garden-board" data-decoration={decoration}>
        {effects.background ? <div className={styles.backgroundWash} aria-hidden="true" /> : null}
        {effects.sparkles ? (
          <div className={styles.sparkleField} aria-hidden="true">
            <span className={`${styles.sparkle} ${styles.sparkleOne}`} />
            <span className={`${styles.sparkle} ${styles.sparkleTwo}`} />
            <span className={`${styles.sparkle} ${styles.sparkleThree}`} />
            <span className={`${styles.sparkle} ${styles.sparkleFour}`} />
          </div>
        ) : null}
        {effects.constellations && connections.length ? (
          <svg className={styles.constellation} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {connections.map(({ leftIndex, rightIndex, expressionId }) => {
              const left = GARDEN_LAYOUTS[leftIndex % GARDEN_LAYOUTS.length];
              const right = GARDEN_LAYOUTS[rightIndex % GARDEN_LAYOUTS.length];
              return <line key={`${leftIndex}-${rightIndex}`} x1={left.left} y1={left.top} x2={right.left} y2={right.top} stroke={expressionById(expressionId)?.color ?? EXPRESSIONS[0].color} />;
            })}
          </svg>
        ) : null}
        {visibleRecords.length ? (
          <div className={styles.cards} data-testid="garden-cards">
            {visibleRecords.map((record, index) => (
              <GardenCard
                key={record.id}
                record={record}
                records={visibleRecords}
                index={index}
                nowMs={nowMs}
                introducedAtMs={introducedAt?.[record.id]}
                treatment={entryTreatmentFor(index)}
                tempo={tempo}
                reducedMotion={reducedMotion}
                showTrail={effects.trails}
              />
            ))}
          </div>
        ) : <WaitingBudsScene reducedMotion={reducedMotion} />}
      </div>
    </section>
  );
}

export interface WaitingBudsSceneProps {
  reducedMotion?: boolean;
  className?: string;
}

export function WaitingBudsScene({ reducedMotion = false, className }: WaitingBudsSceneProps) {
  return (
    <div className={`${styles.waitingBuds}${safeClassName(className)} ${reducedMotion ? styles.reducedMotion : ''}`} data-testid="waiting-buds" aria-live="polite">
      <div className={styles.budField} aria-hidden="true">
        {BUDS.map((bud, index) => <span key={index} className={styles.bud} style={{ '--bud-rotation': `${bud.rotation}deg`, '--bud-delay': bud.delay } as CSSProperties} />)}
      </div>
      <h2>The garden is ready.</h2>
      <p>Share a recognition to help a new expression of love arrive.</p>
    </div>
  );
}
