import type { ChangeEvent } from 'react';
import type { CustomerForm } from '../../domain/types';

export type CustomerTextField = Exclude<keyof CustomerForm, 'method'>;

type TextFieldProps = {
  name: CustomerTextField;
  label: string;
  value: string;
  error?: string;
  onChange: (name: CustomerTextField, value: string) => void;
  type?: 'text' | 'email' | 'tel';
  autoComplete?: string;
  maxLength?: number;
  multiline?: boolean;
  required?: boolean;
};

function TextField({ name, label, value, error, onChange, type = 'text', autoComplete, maxLength, multiline = false, required = true }: TextFieldProps) {
  const id = `checkout-${name}`;
  const attributes = {
    id,
    name,
    value,
    maxLength,
    required,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(name, event.target.value),
  };

  return (
    <div className="sales-field">
      <label htmlFor={id}>{label}{required ? ' *' : ''}</label>
      {multiline ? <textarea {...attributes} rows={4} /> : <input {...attributes} type={type} autoComplete={autoComplete} />}
      {error ? <p className="sales-field-error" id={`${id}-error`}>{error}</p> : null}
    </div>
  );
}

type CustomerFieldsProps = {
  form: CustomerForm;
  errors: Partial<Record<keyof CustomerForm, string>>;
  onChange: (name: CustomerTextField, value: string) => void;
  onMethodChange: (method: CustomerForm['method']) => void;
};

export function CustomerFields({ form, errors, onChange, onMethodChange }: CustomerFieldsProps) {
  return (
    <>
      <fieldset className="sales-form-section">
        <legend>Контактные данные</legend>
        <div className="sales-fields">
          <TextField name="name" label="Имя" value={form.name} error={errors.name} onChange={onChange} autoComplete="name" maxLength={60} />
          <TextField name="email" label="Email" value={form.email} error={errors.email} onChange={onChange} type="email" autoComplete="email" />
          <TextField name="phone" label="Телефон" value={form.phone} error={errors.phone} onChange={onChange} type="tel" autoComplete="tel" />
        </div>
      </fieldset>
      <fieldset className="sales-form-section">
        <legend>Способ получения</legend>
        <div className="sales-methods">
          <label className="sales-radio">
            <input id="checkout-method" type="radio" name="method" value="pickup" checked={form.method === 'pickup'} onChange={() => onMethodChange('pickup')} />
            Самовывоз
          </label>
          <label className="sales-radio">
            <input type="radio" name="method" value="delivery" checked={form.method === 'delivery'} onChange={() => onMethodChange('delivery')} />
            Доставка
          </label>
        </div>
        {form.method === 'delivery' ? (
          <div className="sales-fields">
            <TextField name="city" label="Город" value={form.city} error={errors.city} onChange={onChange} autoComplete="address-level2" />
            <TextField name="address" label="Адрес" value={form.address} error={errors.address} onChange={onChange} autoComplete="street-address" />
          </div>
        ) : null}
      </fieldset>
      <TextField name="comment" label="Комментарий к заказу, до 300 символов" value={form.comment} error={errors.comment} onChange={onChange} maxLength={300} multiline required={false} />
    </>
  );
}
