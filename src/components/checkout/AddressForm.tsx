import type { AddressInput, AddressError } from "@/actions/checkout";

type Props = {
  data: AddressInput;
  errors: AddressError;
  onChange: (field: keyof AddressInput, value: string) => void;
};

const FIELDS: { key: keyof AddressInput; label: string; placeholder: string; className?: string }[] = [
  { key: "name",       label: "Nombre",           placeholder: "María",           className: "col-span-1" },
  { key: "surname",    label: "Apellidos",         placeholder: "García López",    className: "col-span-1" },
  { key: "phone",      label: "Teléfono",          placeholder: "612 345 678",     className: "col-span-2" },
  { key: "street",     label: "Dirección",         placeholder: "Calle Mayor, 12 3ºB", className: "col-span-2" },
  { key: "city",       label: "Ciudad",            placeholder: "Madrid",          className: "col-span-1" },
  { key: "province",   label: "Provincia",         placeholder: "Madrid",          className: "col-span-1" },
  { key: "postalCode", label: "Código postal",     placeholder: "28001",           className: "col-span-1" },
];

const inputCls =
  "w-full rounded-xl border px-4 py-3 text-sm text-stone-800 placeholder:text-stone-300 focus:outline-none focus:ring-2 focus:ring-rose-300 transition";

export function AddressForm({ data, errors, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4">
      {FIELDS.map(({ key, label, placeholder, className }) => (
        <div key={key} className={className}>
          <label className="block text-xs font-medium text-stone-600 mb-1.5">{label}</label>
          <input
            type="text"
            value={data[key] as string}
            onChange={(e) => onChange(key, e.target.value)}
            placeholder={placeholder}
            className={`${inputCls} ${errors[key] ? "border-red-300 bg-red-50" : "border-stone-200 bg-white"}`}
          />
          {errors[key] && (
            <p className="mt-1 text-xs text-red-500">{errors[key]![0]}</p>
          )}
        </div>
      ))}
    </div>
  );
}
