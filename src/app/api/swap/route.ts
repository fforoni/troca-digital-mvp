import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { quoteResponse, userPublicKey } = await request.json();

    if (!quoteResponse || !userPublicKey) {
      return NextResponse.json({ error: 'Parâmetros inválidos' }, { status: 400 });
    }

    const response = await fetch('https://quote-api.jup.ag/v6/swap', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        quoteResponse,
        userPublicKey,
        wrapAndUnwrapSol: true, // Gerencia automaticamente o wSOL para o usuário
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Jupiter Swap API Error:", errorData);
      return NextResponse.json({ error: 'Erro ao criar a transação de swap' }, { status: response.status });
    }

    const { swapTransaction } = await response.json();
    return NextResponse.json({ swapTransaction });

  } catch (error) {
    console.error('Erro no proxy da API de swap:', error);
    return NextResponse.json({ error: 'Erro interno do servidor' }, { status: 500 });
  }
}