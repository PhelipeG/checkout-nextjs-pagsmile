import type { Address } from "./address";
import { type CartItem, totalCents } from "./cart";
import { onlyDigits } from "./digits";

export type Customer = { name: string; email: string; cpf: string };

export type CheckoutOrder = {
  items: CartItem[];
  totalCents: number;
  customer: Customer;
  address: Address;
};

/** Monta o pedido: calcula o total e tira as máscaras de CPF e CEP. */
export function createOrder(
  items: CartItem[],
  customer: Customer,
  address: Address,
): CheckoutOrder {
  return {
    items,
    totalCents: totalCents(items),
    customer: { ...customer, cpf: onlyDigits(customer.cpf) },
    address: { ...address, cep: onlyDigits(address.cep) },
  };
}
