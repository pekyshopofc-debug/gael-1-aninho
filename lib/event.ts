/** Dados centrais do evento — edite aqui se algo mudar. */
export const EVENT = {
  nome: "Gael Alexandre da Silva Oliveira",
  apelido: "Gael",
  tema: "Aviador",
  nascimento: { dia: 15, mesLabel: "Setembro" },
  festa: {
    dia: 12,
    mesLabel: "Setembro",
    horaLabel: "às 19 horas",
    /** Data/hora da festa (fuso de Brasília) — usada no contador regressivo. */
    dataISO: "2026-09-12T19:00:00-03:00",
  },
  local: {
    linhas: [
      "Rua Bolívia, Quadra 3, Lote 7",
      "Residencial Mendanha",
      "Igreja Assembleia de Deus",
    ],
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(
        "Rua Bolívia, Quadra 3, Lote 7, Residencial Mendanha, Igreja Assembleia de Deus"
      ),
  },
} as const;
