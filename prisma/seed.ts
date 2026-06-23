import { PrismaClient, TipoCategoria, TipoConta } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const email = "angela.oliveira.rcc@gmail.com";

  const existente = await db.usuario.findUnique({ where: { email } });
  if (existente) {
    console.log("Seed já aplicado (usuário Angela existe). Nada a fazer.");
    return;
  }

  const senhaHash = await bcrypt.hash("trocar123", 10);

  await db.$transaction(async (tx) => {
    const familia = await tx.familia.create({
      data: { nome: "Família da Angela" },
    });

    const usuario = await tx.usuario.create({
      data: { email, nome: "Angela", senhaHash },
    });

    await tx.membership.create({
      data: { usuarioId: usuario.id, familiaId: familia.id, papel: "ADMIN" },
    });

    const angela = await tx.pessoa.create({
      data: {
        familiaId: familia.id,
        nome: "Angela",
        isTitular: true,
        usuarioId: usuario.id,
      },
    });

    await tx.pessoa.create({
      data: { familiaId: familia.id, nome: "Kamila" },
    });

    const categorias: { nome: string; tipo: TipoCategoria }[] = [
      { nome: "Salário", tipo: "ENTRADA" },
      { nome: "Bônus", tipo: "ENTRADA" },
      { nome: "Comida", tipo: "SAIDA" },
      { nome: "Mercado", tipo: "SAIDA" },
      { nome: "Uber", tipo: "SAIDA" },
      { nome: "Transporte", tipo: "SAIDA" },
      { nome: "Saúde", tipo: "SAIDA" },
      { nome: "Moradia", tipo: "SAIDA" },
      { nome: "Lazer", tipo: "SAIDA" },
      { nome: "Viagem", tipo: "SAIDA" },
      { nome: "Cursos", tipo: "SAIDA" },
    ];
    await tx.categoria.createMany({
      data: categorias.map((c) => ({ ...c, familiaId: familia.id })),
    });

    const contas: { nome: string; tipo: TipoConta; saldoInicial: number }[] = [
      { nome: "Nubank", tipo: "CORRENTE", saldoInicial: 0 },
      { nome: "Caixinha emergência", tipo: "CAIXINHA", saldoInicial: 0 },
    ];
    await tx.conta.createMany({
      data: contas.map((c) => ({ ...c, familiaId: familia.id })),
    });

    const cartoes = [
      { nome: "C6", diaFechamento: 1, diaVencimento: 8 },
      { nome: "Renner", diaFechamento: 1, diaVencimento: 10 },
      { nome: "C&A", diaFechamento: 1, diaVencimento: 10 },
    ];
    for (const c of cartoes) {
      await tx.cartao.create({
        data: { ...c, familiaId: familia.id, titularPessoaId: angela.id },
      });
    }
  });

  console.log("Seed aplicado: família da Angela criada.");
  console.log("Login inicial:", email, "/ senha: trocar123  (troque depois!)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
