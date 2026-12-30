"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, User } from "lucide-react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { checkoutFormSchema, CheckoutFormValues } from "@/lib/payment/schema/checkout-schema";
import { formatCpf } from "@/lib/utils/cpf";

import { AddressFields } from "./address-fields";
import { FieldError } from "./field-error";
import { cardClass, inputClass, sectionTitleClass } from "./input-class";

type Props = {
  onSubmit: (values: CheckoutFormValues) => void;
  disabled?: boolean;
  canSubmit: boolean;
  children?: ReactNode; // para testes, não usado na UI
};

export function CustomerForm({ onSubmit, disabled, canSubmit, children }: Props) {
  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      name: "",
      email: "",
      cpf: "",
      cep: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
    },
    mode: "onTouched",
  });
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = form;

  return (
    <form
      onSubmit={handleSubmit(onSubmit, () =>
        toast.error("Revise os campos destacados", { id: "form-invalid" }),
      )}
      noValidate
      aria-labelledby="form-title"
      className={`${cardClass} space-y-4`}
    >
      <h2 id="form-title" className={sectionTitleClass}>
        <User aria-hidden="true" className="size-5 text-indigo-600" />
        Seus dados
      </h2>

      <div>
        <label htmlFor="name" className="text-sm font-medium">
          Nome completo
        </label>
        <input
          id="name"
          autoComplete="name"
          disabled={disabled}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={inputClass}
          {...register("name")}
        />
        {errors.name && <FieldError id="name-error" message={errors.name.message} />}
      </div>

      <div>
        <label htmlFor="email" className="text-sm font-medium">
          E-mail
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          disabled={disabled}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
          className={inputClass}
          {...register("email")}
        />
        {errors.email && <FieldError id="email-error" message={errors.email.message} />}
      </div>

      <div>
        <label htmlFor="cpf" className="text-sm font-medium">
          CPF
        </label>
        <input
          id="cpf"
          inputMode="numeric"
          placeholder="000.000.000-00"
          disabled={disabled}
          aria-invalid={!!errors.cpf}
          aria-describedby={errors.cpf ? "cpf-error" : undefined}
          className={inputClass}
          {...register("cpf", { onChange: (e) => setValue("cpf", formatCpf(e.target.value)) })}
        />
        {errors.cpf && <FieldError id="cpf-error" message={errors.cpf.message} />}
      </div>

      <AddressFields form={form} errors={errors} disabled={disabled} />
      {children}
      <button
        type="submit"
        disabled={disabled || !canSubmit}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 font-semibold transition-colors text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Lock aria-hidden="true" className="size-4" />
        Pagar
      </button>
      {!canSubmit && (
        <p className="text-center text-sm text-slate-600">Adicione ao menos um item para pagar.</p>
      )}
    </form>
  );
}
