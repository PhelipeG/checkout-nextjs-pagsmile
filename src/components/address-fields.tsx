"use client";

import type { ComponentProps } from "react";
import type { FieldErrors, UseFormReturn } from "react-hook-form";

import { type CepStatus, useCepLookup } from "@/hooks/use-cep-lookup";
import { formatCep } from "@/lib/cep";
import type { CheckoutFormValues } from "@/lib/payment/schema/checkout-schema";

import { inputClass } from "./input-class";

const STATUS_MESSAGE: Record<CepStatus, string> = {
  idle: "",
  loading: "Buscando endereço…",
  found: "Endereço preenchido. Confira e informe o número.",
  not_found: "CEP não encontrado. Confira o número ou preencha o endereço.",
  error: "Não foi possível consultar o CEP. Tente de novo ou preencha o endereço.",
};

type FieldProps = ComponentProps<"input"> & { name: string; label: string; error?: string };

function Field({ name, label, error, className, ...props }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className={inputClass}
        {...props}
      />
      {error && (
        <p id={`${name}-error`} role="alert" className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

type Props = {
  form: UseFormReturn<CheckoutFormValues>;
  errors: FieldErrors<CheckoutFormValues>;
  disabled?: boolean;
};

export function AddressFields({ form, errors, disabled }: Props) {
  const { register, setValue, getValues, trigger } = form;
  const { status, search } = useCepLookup((address) => {
    for (const field of ["street", "neighborhood", "city", "state"] as const) {
      // Só valida campo preenchido, para não acusar erro antes de a pessoa digitar.
      setValue(field, address[field], { shouldValidate: address[field] !== "" });
    }
  });

  function handleSearchClick() {
    void trigger("cep");
    void search(getValues("cep"), { force: true });
  }

  return (
    <fieldset className="space-y-4" disabled={disabled}>
      <legend className="mb-3 text-lg font-semibold">Endereço de entrega</legend>

      <div>
        <div className="flex items-start gap-2">
          <Field
            label="CEP"
            className="flex-1"
            inputMode="numeric"
            autoComplete="postal-code"
            placeholder="00000-000"
            error={errors.cep?.message}
            {...register("cep", {
              onChange: (e) => {
                const cep = formatCep(e.target.value);
                setValue("cep", cep);
                void search(cep);
              },
            })}
          />
          <button
            type="button"
            onClick={handleSearchClick}
            disabled={status === "loading"}
            className="mt-6 rounded-md border border-slate-400 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Buscar CEP
          </button>
        </div>
        <p aria-live="polite" className="mt-1 text-sm text-slate-600">
          {STATUS_MESSAGE[status]}
        </p>
      </div>

      <Field
        label="Rua"
        autoComplete="address-line1"
        error={errors.street?.message}
        {...register("street")}
      />
      <div className="grid grid-cols-[7rem_1fr] gap-3">
        <Field label="Número" error={errors.number?.message} {...register("number")} />
        <Field
          label="Complemento (opcional)"
          autoComplete="address-line2"
          error={errors.complement?.message}
          {...register("complement")}
        />
      </div>
      <Field label="Bairro" error={errors.neighborhood?.message} {...register("neighborhood")} />
      <div className="grid grid-cols-[1fr_5rem] gap-3">
        <Field
          label="Cidade"
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register("city")}
        />
        <Field
          label="UF"
          autoComplete="address-level1"
          maxLength={2}
          error={errors.state?.message}
          {...register("state")}
        />
      </div>
    </fieldset>
  );
}
