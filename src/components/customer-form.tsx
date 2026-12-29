"use client";

import { CustomerFormValues, customerSchema } from "@/lib/payment/schema/checkout-schema";
import { formatCpf } from "@/lib/utils/cpf";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

type Props = {
  onSubmit: (values: CustomerFormValues) => void;
  disabled?: boolean;
  canSubmit: boolean;
};

const inputClass =
  "mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 aria-[invalid=true]:border-red-600 disabled:opacity-50";

export function CustomerForm({ onSubmit, disabled, canSubmit }: Props) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: { name: "", email: "", cpf: "" },
    mode: "onTouched",
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate aria-labelledby="form-title" className="space-y-4">
      <h2 id="form-title" className="text-xl font-semibold">Seus dados</h2>

      <div>
        <label htmlFor="name" className="text-sm font-medium">Nome completo</label>
        <input
          id="name"
          autoComplete="name"
          disabled={disabled}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? "name-error" : undefined}
          className={inputClass}
          {...register("name")}
        />
        {errors.name && (
          <p id="name-error" role="alert" className="mt-1 text-sm text-red-700">{errors.name.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="text-sm font-medium">E-mail</label>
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
        {errors.email && (
          <p id="email-error" role="alert" className="mt-1 text-sm text-red-700">{errors.email.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="cpf" className="text-sm font-medium">CPF</label>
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
        {errors.cpf && (
          <p id="cpf-error" role="alert" className="mt-1 text-sm text-red-700">{errors.cpf.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={disabled || !canSubmit}
        className="w-full rounded-md bg-emerald-700 px-4 py-2.5 font-semibold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Pagar
      </button>
      {!canSubmit && <p className="text-sm text-slate-600">Adicione ao menos um item para pagar.</p>}
    </form>
  );
}