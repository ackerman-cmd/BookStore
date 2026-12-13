import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTitle } from '../../app/format';
import { useShop } from '../../app/shop';
import { validateCustomer } from '../../domain/checkout';
import type { CustomerForm } from '../../domain/types';
import { CustomerFields } from './CustomerFields';
import type { CustomerTextField } from './CustomerFields';
import { OrderSummary } from './OrderSummary';
import './sales.css';

const initialForm: CustomerForm = { name: '', email: '', phone: '', method: 'pickup', city: '', address: '', comment: '' };
const fieldOrder: (keyof CustomerForm)[] = ['name', 'email', 'phone', 'method', 'city', 'address', 'comment'];

export function CheckoutPage() {
  useTitle('Оформление заказа');
  const { summary, checkout } = useShop();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerForm, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submissionPending = useRef(false);

  function changeField(name: CustomerTextField, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submissionPending.current || !summary.canCheckout) return;
    const result = validateCustomer(form);
    setErrors(result.errors);
    setSubmitError('');
    if (!result.customer) {
      const firstInvalidField = fieldOrder.find((name) => result.errors[name]);
      document.getElementById(`checkout-${firstInvalidField}`)?.focus();
      return;
    }
    submissionPending.current = true;
    setSubmitting(true);
    try {
      const order = await checkout(result.customer);
      navigate(`/order/${encodeURIComponent(order.id)}`);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Не удалось сохранить заказ. Попробуйте ещё раз.');
      submissionPending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="sales-heading">
        <h1 className="page-title">Оформление заказа</h1>
        <Link className="text-link" to="/cart">Вернуться в корзину</Link>
      </div>
      {summary.rows.length === 0 ? (
        <section className="empty-state">
          <h2>Корзина пуста</h2>
          <p>Добавьте книги, чтобы оформить заказ.</p>
          <Link className="button" to="/">Перейти в каталог</Link>
        </section>
      ) : (
        <div className="sales-layout">
          <form id="checkout-form" className="sales-form" onSubmit={submit} noValidate aria-busy={submitting}>
            <p className="sales-form-note">Поля со звёздочкой обязательны. Российский телефон можно указать с +7 или 8, пробелами, скобками и дефисами.</p>
            {Object.keys(errors).length > 0 ? <p className="sales-form-status" role="alert">Проверьте поля с сообщениями об ошибках.</p> : null}
            {submitError ? <p className="sales-form-status" role="alert">{submitError}</p> : null}
            <fieldset className="sales-form-body" disabled={submitting}>
              <CustomerFields
                form={form}
                errors={errors}
                onChange={changeField}
                onMethodChange={(method) => setForm((current) => ({ ...current, method }))}
              />
            </fieldset>
          </form>
          <OrderSummary summary={summary}>
            {!summary.canCheckout ? <p className="sales-warning" role="alert">В корзине есть недоступные книги. Удалите их перед оформлением.</p> : null}
            <p className="sales-form-note">Заказ сохранится в истории этого браузера.</p>
            <button className="button sales-checkout-action" type="submit" form="checkout-form" disabled={submitting || !summary.canCheckout}>
              {submitting ? 'Сохраняем заказ…' : 'Подтвердить заказ'}
            </button>
          </OrderSummary>
        </div>
      )}
    </>
  );
}
