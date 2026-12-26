import {
  ShoppingCart, Home, Car, Heart, Zap, Gamepad2, Briefcase,
  TrendingUp, Tag, Banknote, CreditCard, Wallet, Landmark, Coffee,
  Utensils, Gift, Plane, Smartphone, GraduationCap,
} from 'lucide-react';

export function CategoryIcon({ name, className = 'w-5 h-5' }: { name?: string; className?: string }) {
  switch (name) {
    case 'shopping-cart': return <ShoppingCart className={className} />;
    case 'home': return <Home className={className} />;
    case 'car': return <Car className={className} />;
    case 'heart': return <Heart className={className} />;
    case 'zap': return <Zap className={className} />;
    case 'gamepad-2': return <Gamepad2 className={className} />;
    case 'briefcase': return <Briefcase className={className} />;
    case 'trending-up': return <TrendingUp className={className} />;
    case 'coffee': return <Coffee className={className} />;
    case 'utensils': return <Utensils className={className} />;
    case 'gift': return <Gift className={className} />;
    case 'plane': return <Plane className={className} />;
    case 'smartphone': return <Smartphone className={className} />;
    case 'graduation-cap': return <GraduationCap className={className} />;
    default: return <Tag className={className} />;
  }
}

export function WalletIcon({ name, className = 'w-5 h-5' }: { name?: string; className?: string }) {
  switch (name) {
    case 'banknote': return <Banknote className={className} />;
    case 'credit-card': return <CreditCard className={className} />;
    case 'landmark': return <Landmark className={className} />;
    default: return <Wallet className={className} />;
  }
}
