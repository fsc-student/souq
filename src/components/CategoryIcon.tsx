import { Car, House, Monitor, Shirt, Smartphone, Sofa, Tag, type LucideProps } from "lucide-react";

const icons = { car: Car, smartphone: Smartphone, monitor: Monitor, sofa: Sofa, house: House, shirt: Shirt };

export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = icons[name as keyof typeof icons] ?? Tag;
  return <Icon {...props} />;
}
