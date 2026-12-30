"use client";

import { LoaderCircle, MapPin, Search } from "lucide-react";
import type { ComponentProps } from "react";
import type { FieldErrors, UseFormReturn } from "react-hook-form";

import { type CepStatus, useCepLookup } from "@/hooks/use-cep-lookup";
import { formatCep } from "@/lib/cep";
import type { CheckoutFormValues } from "@/lib/payment/schema/checkout-schema";

import { FieldError } from "./field-error";
import { inputClass, sectionTitleClass } from "./input-class";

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
      {error && <FieldError id={`${name}-error`} message={error} />}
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
      <legend className={`${sectionTitleClass} mb-3`}>
        <MapPin aria-hidden="true" className="size-5 text-indigo-600" />
        Endereço de entrega
      </legend>

      <div>
        <div className="flex items-start gap-2">
          <Field
            label="CEP"
            className="min-w-0 flex-1"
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
            className="mt-7 inline-flex h-11 shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {status === "loading" ? (
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
            ) : (
              <Search aria-hidden="true" className="size-4" />
            )}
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
      <div className="grid gap-3 min-[400px]:grid-cols-[7rem_minmax(0,1fr)]">
        <Field label="Número" error={errors.number?.message} {...register("number")} />
        <Field
          label="Complemento (opcional)"
          autoComplete="address-line2"
          error={errors.complement?.message}
          {...register("complement")}
        />
      </div>
      <Field label="Bairro" error={errors.neighborhood?.message} {...register("neighborhood")} />
      <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-3">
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
