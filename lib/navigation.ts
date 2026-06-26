import type { Route } from "next";
import type { LucideIcon } from "lucide-react";
import {
  BarChart3,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Receipt,
  Repeat,
  Settings,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: Route;
  icon: LucideIcon;
};

export type NavSection = {
  title: string;
  items: NavItem[];
};

export const navSections: NavSection[] = [
  {
    title: "Principal",
    items: [
      { label: "Início", href: "/", icon: LayoutDashboard },
      { label: "Lançamentos", href: "/lancamentos", icon: Receipt },
      { label: "Faturas", href: "/faturas", icon: CreditCard },
    ],
  },
  {
    title: "Planejamento",
    items: [
      { label: "Planejamento", href: "/planejamento", icon: CalendarDays },
      { label: "Recorrências", href: "/recorrencias", icon: Repeat },
      { label: "Metas", href: "/metas", icon: Target },
    ],
  },
  {
    title: "Análise",
    items: [
      { label: "Quem te deve", href: "/dividas", icon: Users },
      { label: "Investimentos", href: "/investimentos", icon: TrendingUp },
      { label: "Visão anual", href: "/ano", icon: BarChart3 },
    ],
  },
  {
    title: "Sistema",
    items: [{ label: "Configurações", href: "/config", icon: Settings }],
  },
];

export const configNavItems: [string, Route][] = [
  ["Pessoas", "/config/pessoas"],
  ["Categorias", "/config/categorias"],
  ["Contas", "/config/contas"],
  ["Cartões", "/config/cartoes"],
];
