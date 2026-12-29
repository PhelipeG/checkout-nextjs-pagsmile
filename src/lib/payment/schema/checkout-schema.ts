
import { isValidCpf } from "@/lib/utils/cpf";
import { z } from "zod";


export const customerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Informe seu nome completo")
    .refine((v) => v.split(/\s+/).length >= 2, "Informe nome e sobrenome"),
  email: z.string().trim().pipe(z.email("E-mail inválido")),
  cpf: z.string().refine(isValidCpf, "CPF inválido"),
});

export type CustomerFormValues = z.infer<typeof customerSchema>;