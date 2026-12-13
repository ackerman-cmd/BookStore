import type { ReactNode } from 'react';
import { money } from '../../app/format';
import type { CartSummary } from '../../domain/types';

type OrderSummaryProps = {
  summary: Pick<CartSummary, 'quantity' | 'subtotal' | 'discount' | 'total'>;
  children?: ReactNode;
};

export function OrderSummary({ summary, children }: OrderSummaryProps) {
  return (
    <aside className="sales-summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Ваш заказ</h2>
      <dl className="sales-totals" aria-live="polite" aria-atomic="true">
        <div><dt>Количество книг</dt><dd>{summary.quantity}</dd></div>
        <div><dt>Сумма без скидки</dt><dd>{money(summary.subtotal)}</dd></div>
        <div><dt>Скидка</dt><dd>−{money(summary.discount)}</dd></div>
        <div className="sales-grand-total"><dt>Итого</dt><dd>{money(summary.total)}</dd></div>
      </dl>
      {children}
    </aside>
  );
}
