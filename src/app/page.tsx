import { Checkout } from "@/components/checkout";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-bold">Minha Loja</h1>
      <p className="mt-2 text-slate-600">Checkout com pagamento em ambiente de testes.</p>
      <div className="mt-8">
        <Checkout />
      </div>
    </main>
  );
}
