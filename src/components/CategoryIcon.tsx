import {
  Briefcase,
  Calculator,
  Code2,
  Layers,
  Megaphone,
  Palette,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  Briefcase,
  Zap,
  Sparkles,
  Megaphone,
  Palette,
  Code2,
  ShieldCheck,
  Calculator,
  Layers,
};

export function CategoryIcon({
  name,
  className = "w-5 h-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] || Layers;
  return <Icon className={className} aria-hidden="true" />;
}
