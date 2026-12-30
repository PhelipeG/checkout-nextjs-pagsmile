import { z } from "zod";

import { isCompleteCep } from "@/domain/address";
import { isValidCpf } from "@/domain/cpf";

export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Informe seu nome completo")
    .refine((v) => v.split(/\s+/).length >= 2, "Informe nome e sobrenome"),
  email: z.string().trim().pipe(z.email("E-mail inválido")),
  cpf: z.string().refine(isValidCpf, "CPF inválido"),
});

export const addressSchema = z.object({
  cep: z.string().refine(isCompleteCep, "Informe um CEP com 8 dígitos"),
  street: z.string().trim().min(1, "Informe a rua"),
  number: z.string().trim().min(1, "Informe o número"),
  complement: z.string().trim(),
  neighborhood: z.string().trim().min(1, "Informe o bairro"),
  city: z.string().trim().min(1, "Informe a cidade"),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "UF inválida"),
});

export const checkoutFormSchema = customerSchema.extend(addressSchema.shape);

export type CheckoutFormValues = z.infer<typeof checkoutFormSchema>;
