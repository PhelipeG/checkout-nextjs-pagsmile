import type { ComponentProps } from "react";

import { FieldError } from "./field-error";
import { inputClass } from "./styles";

type Props = ComponentProps<"input"> & { label: string; error?: string };

/** Input com rótulo e mensagem de erro. Sem `id`, usa o `name` do campo. */
export function Field({ id, name, label, error, className, ...props }: Props) {
  const inputId = id ?? name;
  const errorId = `${inputId}-error`;

  return (
    <div className={className}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={inputClass}
        {...props}
      />
      {error && <FieldError id={errorId} message={error} />}
    </div>
  );
}
