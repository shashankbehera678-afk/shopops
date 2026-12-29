import { useEffect, useRef, useState } from 'react';
import { focusFirstError } from '../lib/a11y';
import type { Address } from '../lib/types';
import { Field } from './ui';

type Values = Omit<Address, 'id'>;
const labels: Record<keyof Values, [string, string, string]> = {
  recipient: ['Full name', 'name', 'Enter the name for this delivery.'],
  phone: ['Mobile number', 'tel-national', 'Enter a 10-digit mobile number.'],
  line1: ['House number and street', 'street-address', 'Enter the house number and street.'],
  city: ['City or town', 'address-level2', 'Enter the city or town.'],
  state: ['State', 'address-level1', 'Enter the state.'],
  pin: ['PIN code', 'postal-code', 'Enter a 6-digit PIN code.'],
};

export default function AddressForm({ address, name = '', focus = false, onSave, onCancel }: { address?: Address; name?: string; focus?: boolean; onSave: (a: Address) => void; onCancel?: () => void }) {
  const [values, setValues] = useState<Values>(address ?? { recipient: name, phone: '', line1: '', city: '', state: '', pin: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const form = useRef<HTMLFormElement>(null);
  // Opened by a button: start in the first field.
  useEffect(() => { if (focus) form.current?.querySelector('input')?.focus(); }, [focus]);
  const keys = Object.keys(labels) as (keyof Values)[];
  return (
    <form ref={form} noValidate className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      const form = e.currentTarget;
      const clean = Object.fromEntries(keys.map((k) => [k, values[k].trim()])) as Values;
      const ok = (k: keyof Values) => (k === 'phone' ? /^[6-9]\d{9}$/.test(clean.phone) : k === 'pin' ? /^[1-9]\d{5}$/.test(clean.pin) : clean[k].length > 1);
      const found = Object.fromEntries(keys.filter((k) => !ok(k)).map((k) => [k, labels[k][2]]));
      setErrors(found);
      if (Object.keys(found).length) focusFirstError(form);
      else onSave({ ...clean, id: address?.id ?? `a${Date.now()}` });
    }}>
      {keys.map((k) => <Field key={k} required label={labels[k][0]} autoComplete={labels[k][1]} inputMode={k === 'phone' || k === 'pin' ? 'numeric' : undefined} maxLength={k === 'phone' ? 10 : k === 'pin' ? 6 : 100} value={values[k]} error={errors[k]} onChange={(e) => setValues({ ...values, [k]: e.target.value })} />)}
      <div className="flex flex-wrap gap-3 sm:col-span-2"><button type="submit" className="btn">Save address</button>{onCancel && <button type="button" className="btn-line" onClick={onCancel}>Cancel</button>}</div>
    </form>
  );
}
