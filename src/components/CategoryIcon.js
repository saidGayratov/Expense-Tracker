import {
  ArrowDownLeft,
  Banknote,
  BookOpen,
  Briefcase,
  Car,
  Coins,
  Dumbbell,
  Gamepad2,
  Gift,
  Heart,
  Home,
  Laptop,
  RotateCcw,
  Shirt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
} from "lucide-react";

const ICON_MAP = {
  ArrowDownLeft,
  Banknote,
  BookOpen,
  Briefcase,
  Car,
  Coins,
  Dumbbell,
  Gamepad2,
  Gift,
  Heart,
  Home,
  Laptop,
  RotateCcw,
  Shirt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Wallet,
  Wifi,
  Wrench,
  Zap,
};

export default function CategoryIcon({ name, className = "h-4 w-4" }) {
  const Icon = ICON_MAP[name] || Wallet;
  return <Icon className={className} />;
}