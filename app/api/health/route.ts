export async function POST(req: Request) {
  const body = await req.json();
  const { niche } = body;

  // Simulação de IA (mock)
  const fakeResponse = {
    hooks: [
      `Você está cometendo um erro grave em ${niche}...`,
      `Ninguém está falando isso sobre ${niche}...`,
      `Se você quer crescer em ${niche}, precisa saber disso...`
    ],
    script: `Hoje eu vou te mostrar algo que pode mudar completamente a forma como você enxerga ${niche}. A maioria das pessoas está fazendo errado, e isso está impedindo resultados reais...`,
    tone: "Provocativo e direto"
  };

  return Response.json(fakeResponse);
}
