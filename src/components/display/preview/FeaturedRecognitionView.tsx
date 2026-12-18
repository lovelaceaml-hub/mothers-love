import { EXPRESSIONS } from '@/lib/catalog';
import type { Recognition } from '@/lib/contracts';
import { recognitionReadingPageCount, splitVerbatimMessage } from '@/lib/display/reading-pages';

import styles from './FeaturedRecognitionView.module.css';

const expressionMap = new Map(EXPRESSIONS.map((expression) => [expression.id, expression]));

function expression(id: number) {
  return expressionMap.get(id) ?? EXPRESSIONS[0];
}

function isExpressionPage(recognition: Recognition, pageIndex: number): boolean {
  const messagePages = splitVerbatimMessage(recognition.message);
  return pageIndex >= messagePages.length && (messagePages.length > 1 || recognition.expressionIds.length > 4);
}

function ExpressionPill({ id }: { id: number }) {
  const item = expression(id);
  return <span className={styles.expressionPill} style={{ backgroundColor: item.color }}>{item.phrase}</span>;
}

/** The Featured Recognition screen as Display Studio previews it: one full message, page by page. */
export function FeaturedRecognitionView({ recognition, readingPageIndex = 0 }: { recognition: Recognition; readingPageIndex?: number }) {
  const primary = expression(recognition.expressionIds[0]);
  const messagePages = splitVerbatimMessage(recognition.message);
  const pageCount = recognitionReadingPageCount(recognition);
  const pageIndex = Math.min(readingPageIndex, pageCount - 1);
  const expressionPage = isExpressionPage(recognition, pageIndex);
  const showExpressions = expressionPage || pageCount === 1;
  return (
    <section className={`${styles.screen} ${styles.featuredScreen}`} aria-labelledby="featured-title" data-motion-key="featured-shimmer">
      <div className={styles.featureExpression} style={{ backgroundColor: primary.color }}>
        <p className={styles.eyebrow}>AN EXPRESSION OF MOTHER&apos;S LOVE</p>
        <span className={styles.featureNumber}>{String(primary.id).padStart(2, '0')}</span>
        <h2>{primary.phrase}</h2>
        <p>{primary.principle}</p>
      </div>
      <div
        className={styles.featureReading}
        data-testid="featured-reading"
        data-page-index={pageIndex}
        data-page-count={pageCount}
      >
        <p className={styles.eyebrow}>FULL RECOGNITION</p>
        <h2 id="featured-title">Thank you, {recognition.recipient}.</h2>
        {expressionPage ? <p className={styles.continuationHeading}>Associated expressions</p> : (
          <p className={styles.fullMessage} data-testid="featured-message-segment">{messagePages[pageIndex]}</p>
        )}
        {showExpressions ? (
          <div className={styles.expressionList} aria-label="All associated expressions" data-testid="featured-expressions">
            {recognition.expressionIds.map((id) => <ExpressionPill key={id} id={id} />)}
          </div>
        ) : null}
        {pageCount > 1 ? <p className={styles.continuationLabel} aria-live="polite">{`Reading ${pageIndex + 1} of ${pageCount}`}</p> : null}
      </div>
    </section>
  );
}
