import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { inputMint, outputMint, amount, slippageBps } = await request.json();

    if (!inputMint || !outputMint || !amount) {
      return NextResponse.json({ error: 'Parâmetros inválidos' }, { status: 400 });
    }

    // A amount deve ser em unidades atômicas do token (lamports)
    // O frontend enviará o valor já ajustado pela casa decimal do token.
    const url = `https://quote-api.jup.ag/v6/quote?inputMint=${inputMint}&outputMint=${outputMint}&amount=${amount}&slippageBps=${slippageBps || 50}`;

    const response = await fetch(url);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Jupiter API Error:", errorData);
      return NextResponse.json({ error: 'Erro ao buscar cotação da Jupiter' }, { status: response.status });
    }

    const quoteResponse = await response.json();
    return NextResponse.json(quoteResponse);

  } catch (error) {
    console.error('Erro no proxy da API de cotação:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}