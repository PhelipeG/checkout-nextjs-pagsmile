"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, User } from "lucide-react";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  checkoutFormSchema,
  type CheckoutFormValues,
} from "@/application/checkout/checkout-schema";
import { Field } from "@/components/ui/field";
import { cardClass, sectionTitleClass } from "@/components/ui/styles";
import type { AddressLookup } from "@/domain/address";
import { formatCpf } from "@/domain/cpf";

import { AddressFields } from "./address-fields";

type Props = {
  onSubmit: (values: CheckoutFormValues) => void;
  lookupAddress: AddressLookup;
  disabled?: boolean;
  canSubmit: boolean;
  /** Campos extras do gateway, como os do cartão. */
  children?: ReactNode;
};

export function CustomerForm({ onSubmit, lookupAddress, disabled, canSubmit, children }: Props) {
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

      <Field
        label="Nome completo"
        autoComplete="name"
        disabled={disabled}
        error={errors.name?.message}
        {...register("name")}
      />
      <Field
        label="E-mail"
        type="email"
        autoComplete="email"
        disabled={disabled}
        error={errors.email?.message}
        {...register("email")}
      />
      <Field
        label="CPF"
        inputMode="numeric"
        placeholder="000.000.000-00"
        disabled={disabled}
        error={errors.cpf?.message}
        {...register("cpf", { onChange: (e) => setValue("cpf", formatCpf(e.target.value)) })}
      />

      <AddressFields
        form={form}
        errors={errors}
        lookupAddress={lookupAddress}
        disabled={disabled}
      />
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
