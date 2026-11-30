import type { Project } from "../types/projects"

export const PROJECTS: Project[] = [
  {
    id: "mano-do-ceu",
    title: "MANO do Céu",
    period: {
      start: "08.2026",
    },
    link: "https://www.sampasky.com.br",
    skills: ["Para AcesseFy", "Sampa Sky", "Agente de voz", "IoT"],
    description: `Projeto da AcesseFy no Sampa Sky, em São Paulo. Atuei em:
- Agente de voz com IA para a sala de reunião, que anota pedidos e manda para o restaurante.
- Automação da sala por IoT: persianas, luz, TV e ar-condicionado.
- App desktop em Electron que se atualiza sozinho e tem manutenção remota.`,
    icon: <img src="/images/projects/sampasky.png" alt="" />,
  },
  {
    id: "seg-summit-2026",
    title: "Seg Summit 2026",
    period: {
      start: "09.2026",
      end: "10.2026",
    },
    link: "https://segsummit.com.br",
    skills: [
      "Para AcesseFy",
      "Evento",
      "Totem com IA",
      "GPU na nuvem",
      "Resend",
    ],
    description: `Evento no Distrito Anhembi, em São Paulo. Fui responsável por praticamente todo o desenvolvimento dos produtos do estande:
- Totens de atendimento com IA.
- Brinde com IA generativa: a foto tirada no totem vira um personagem 3D em vídeo, gerado na GPU da nossa própria infraestrutura e entregue por e-mail com Resend.`,
    icon: <img src="/images/projects/segsummit.png" alt="" />,
  },
  {
    id: "ia-sec-360",
    title: "IA SEC 360",
    period: {
      start: "08.2026",
      end: "08.2026",
    },
    link: "https://iasec360.acessefy.com.br",
    skills: ["Para AcesseFy", "Evento", "Avatar de voz", "WhatsApp"],
    description: `Evento para síndicos de condomínio. Fui responsável por praticamente todo o desenvolvimento:
- Avatar de voz que apresentava o evento, fazia o cadastro conversando e enviava o convite pelo WhatsApp.`,
    icon: <img src="/images/projects/iasec360.png" alt="" />,
  },
]
