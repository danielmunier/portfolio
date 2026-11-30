import type { Experience } from "@/features/portfolio/types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "acessefy",
    companyName: "AcesseFy",
    companyLogo: "/images/companies/acessefy.png",
    companyWebsite: "https://acessefy.com.br",
    location: "São Paulo, SP",
    positions: [
      {
        id: "1",
        title: "Desenvolvedor Full Stack Pleno",
        employmentPeriod: {
          start: "05.2025",
        },
        description: `Atuo em todas as camadas, do áudio em tempo real ao banco de dados, do app ao deploy, e acompanho a operação depois que vai para o ar. Sou o principal contribuidor dos repositórios centrais, com mais de 2.500 commits.

- **IA e agentes de voz:** agentes em tempo real com vários papéis e ferramentas (tool calling, MCP), reconhecimento e síntese de fala em português, e troca de modelo só depois de testar com gravações reais.
- **Visão computacional:** reconhecimento facial com prova de vida em produção, ajustado para câmeras e luz do mundo real.
- **IA generativa de vídeo:** avatares falantes gerados em GPU na nuvem, com mais de 2.000 falas em até 4 idiomas.
- **Backend e integrações:** API central em NestJS e PostgreSQL com eventos em tempo real, integração com sistemas de terceiros e chamadas de voz pelo WhatsApp com a API da Meta.
- **Web, mobile e desktop:** sistemas web e painéis em React, app Android e iOS publicado nas lojas com versões white label para parceiros, e apps desktop em Electron.
- **IoT:** controle de ambientes por voz, como luz, ar-condicionado, TV e persianas.
- **Infra e dados:** Docker em servidores Linux, deploy contínuo, diagnóstico em produção e relatórios em SQL sobre o uso.`,
        skills: [
          "TypeScript",
          "Python",
          "NestJS",
          "Prisma",
          "PostgreSQL",
          "React 19",
          "React Native",
          "Electron",
          "FastAPI",
          "WebSocket",
          "Docker",
          "Linux",
        ],
      },
    ],
    isCurrentEmployer: true,
  },
  {
    id: "lince",
    companyName: "Lince Corporate",
    companyLogo: "/images/companies/lince.png",
    location: "Rio de Janeiro, RJ",
    positions: [
      {
        id: "1",
        title: "Desenvolvedor Full Stack Júnior",
        employmentPeriod: {
          start: "01.2022",
          end: "01.2023",
        },
        description: `- Landing pages e aplicações web em Next.js para divulgação de serviços e projetos.
- Automação de processos internos e manutenção da infraestrutura de TI.`,
        skills: ["Next.js", "React", "Automação", "Infraestrutura de TI"],
      },
    ],
  },
]
