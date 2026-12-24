// Repassa a consulta da aba Descontos ao Biodata, sem alterar os dados.
// O navegador não consegue chamar o Biodata direto (bloqueio de CORS).
import type { NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const DATA = /^\d{4}-\d{2}-\d{2}$/;

export async function GET(req: NextRequest) {
  // O middleware libera /api, então a rota confere o login do painel.
  if (req.cookies.get('auth')?.value !== 'true') {
    return Response.json({ error: 'Não autenticado.' }, { status: 401 });
  }

  const inicio = req.nextUrl.searchParams.get('inicio') ?? '';
  const fim = req.nextUrl.searchParams.get('fim') ?? '';
  if (!DATA.test(inicio) || !DATA.test(fim)) {
    return Response.json({ error: 'Período inválido.' }, { status: 400 });
  }

  const url =
    'https://apis.biodataweb.net/ImagemCor544/biodata/dashboard/grafico' +
    '?target_url=null' +
    '&procedure=spBIListaDescontoDtAtende' +
    '&parametros=%40DATAINICIO,%40DATAFIM,%40UNIDADE' +
    `&valores=${inicio},${fim},_,` +
    '&idSAC=544';

  try {
    const res = await fetch(url, { cache: 'no-store' });
    return new Response(res.body, {
      status: res.status,
      headers: {
        'Content-Type': res.headers.get('Content-Type') ?? 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch (e) {
    console.error('descontos:', e);
    return Response.json({ error: 'Falha ao consultar o Biodata.' }, { status: 502 });
  }
}
