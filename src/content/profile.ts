// Edite este arquivo: é o que aparece na página pública /portfolio.
// Edit this file: it feeds the public /portfolio page.
export const profile = {
  name: "Seu nome",
  headline: {
    pt: "A caminho de Forward Deployed Engineering",
    en: "Building toward Forward Deployed Engineering",
  },
  bio: {
    pt: "Escreva aqui duas ou três frases sobre você: o que já entregou, com que tipo de cliente e o que procura.",
    en: "Write two or three sentences about yourself here: what you have shipped, for what kind of customer, and what you are looking for.",
  },
  github: "", // ex.: "https://github.com/seu-usuario"
  linkedin: "",
  email: "",
};

// Cada entrega concluída vira um item aqui. Só aparece como "publicada" quando tiver `url`.
// `course` é o código da disciplina (FDE-302 etc.).
export type PortfolioItem = {
  course: string;
  title: { pt: string; en: string };
  summary: { pt: string; en: string };
  url: string;
  stack: string[];
};
export const items: PortfolioItem[] = [
  // {
  //   course: "FDE-302",
  //   title: { pt: "RAG sobre documentos públicos", en: "RAG over public documents" },
  //   summary: { pt: "O que faz, para quem e o resultado medido.", en: "What it does, for whom, and the measured result." },
  //   url: "https://github.com/seu-usuario/rag-docs",
  //   stack: ["Python", "pgvector", "Claude API"],
  // },
];
