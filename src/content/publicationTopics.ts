// src/content/publicationTopics.ts
// ONE place that lists every topic and focus area shown on the Publications page.
// To add or rename something later, edit this file only.
import {
  Leaf,
  TrendingUp,
  HeartHandshake,
  Users,
  ShieldCheck,
  Recycle,
  Zap,
  Wind,
  RefreshCw,
  Globe,
  Sprout,
  Scale,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type Accent = {
  soft: string; // light background for icons
  text: string; // icon / label colour
  bar: string; // top bar shown on hover
  hoverBorder: string; // card border on hover
};

export type SubTopic = {
  key: string; // backend page key (must match the backend list exactly)
  name: string;
  description: string;
  path: string; // public page url (from App.tsx)
  icon: LucideIcon;
};

export type Topic = {
  id: string; // used in the link  /publications#investment
  name: string;
  tagline: string;
  description: string;
  path: string;
  icon: LucideIcon;
  accent: Accent;
  subtopics: SubTopic[];
};

export const topics: Topic[] = [
  {
    id: "climate-change",
    name: "Climate Change",
    tagline: "Environment and security",
    description:
      "Policy-focused research on climate risk, energy systems and environmental security.",
    path: "/climate-change",
    icon: Leaf,
    accent: {
      soft: "bg-emerald-50",
      text: "text-emerald-700",
      bar: "bg-emerald-500",
      hoverBorder: "hover:border-emerald-300",
    },
    subtopics: [
      {
        key: "security-diplomacy",
        name: "Security & Diplomacy",
        description: "How climate pressures reshape regional security, cooperation and diplomacy.",
        path: "/climate-change/security-diplomacy",
        icon: ShieldCheck,
      },
      {
        key: "wastemanagement",
        name: "Waste Management",
        description: "Circular-economy approaches, regulation and infrastructure for waste systems.",
        path: "/climate-change/waste-management",
        icon: Recycle,
      },
      {
        key: "energy",
        name: "Energy",
        description: "Energy security, supply systems and the economics of a changing energy mix.",
        path: "/climate-change/energy",
        icon: Zap,
      },
      {
        key: "airpolution",
        name: "Air Pollution",
        description: "Evidence on air quality, public-health impact and regulatory responses.",
        path: "/climate-change/air-pollution",
        icon: Wind,
      },
    ],
  },
  {
    id: "investment",
    name: "Investment",
    tagline: "Markets and risk",
    description:
      "Analysis for investors and decision-makers on capital flows, risk and regulation.",
    path: "/investment",
    icon: TrendingUp,
    accent: {
      soft: "bg-sky-50",
      text: "text-sky-700",
      bar: "bg-sky-500",
      hoverBorder: "hover:border-sky-300",
    },
    subtopics: [
      {
        key: "energytransition",
        name: "Energy Transition",
        description: "Capital flows, policy signals and risks in the shift to low-carbon energy.",
        path: "/investment/energy-transition",
        icon: RefreshCw,
      },
      {
        key: "geopoliticalrisk",
        name: "Geopolitical Risk",
        description: "Political and strategic risk analysis for investors and policy makers.",
        path: "/investment/geopolitical-risk",
        icon: Globe,
      },
      {
        key: "greeninvestment",
        name: "Green Investment",
        description: "Financing sustainable projects, green instruments and market trends.",
        path: "/investment/green-investment",
        icon: Sprout,
      },
      {
        key: "regulatoryreform",
        name: "Regulatory Reform",
        description: "Regulatory change, compliance landscapes and their market implications.",
        path: "/investment/regulatory-reform",
        icon: Scale,
      },
    ],
  },
  {
    id: "poverty-management",
    name: "Poverty Management",
    tagline: "Inclusive growth",
    description:
      "Research on poverty reduction, social protection and inclusive economic policy.",
    path: "/poverty-management",
    icon: HeartHandshake,
    accent: {
      soft: "bg-amber-50",
      text: "text-amber-700",
      bar: "bg-amber-500",
      hoverBorder: "hover:border-amber-300",
    },
    subtopics: [
      {
        key: "povertymanagement",
        name: "Poverty Management",
        description:
          "Evidence, policy options and case studies on reducing poverty and building resilient communities.",
        path: "/poverty-management",
        icon: HeartHandshake,
      },
    ],
  },
  {
    id: "women-empowerment",
    name: "Women Empowerment",
    tagline: "Equity and leadership",
    description:
      "Analysis of gender equity, economic participation and women's leadership.",
    path: "/women-empowerment",
    icon: Users,
    accent: {
      soft: "bg-rose-50",
      text: "text-rose-700",
      bar: "bg-rose-500",
      hoverBorder: "hover:border-rose-300",
    },
    subtopics: [
      {
        key: "womenempowerment",
        name: "Women Empowerment",
        description:
          "Research on economic participation, leadership and the policies that widen opportunity.",
        path: "/women-empowerment",
        icon: Users,
      },
    ],
  },
];

// Look up a backend page key -> its topic and focus area
export const PAGE_INDEX: Record<string, { topic: Topic; sub: SubTopic }> = {};
topics.forEach((topic) => {
  topic.subtopics.forEach((sub) => {
    PAGE_INDEX[sub.key] = { topic, sub };
  });
});

export const ALL_PAGE_KEYS = Object.keys(PAGE_INDEX);
