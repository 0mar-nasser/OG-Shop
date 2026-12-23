import { HeroSection } from '@/components/home/HeroSection';
import { FeaturedProducts } from '@/components/home/FeaturedProducts';
import { PromoBanner } from '@/components/home/PromoBanner';
import { NewArrivals } from '@/components/home/NewArrivals';
import { GenderSection } from '@/components/home/GenderSection';

export default function HomePage() {
  return (
    <div className="space-y-0">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Shop by Gender / Category (Men, Women, Unisex) */}
      <GenderSection />

      {/* 3. Featured Products (Best Sellers) */}
      <FeaturedProducts />

      {/* 4. Single Promotional Banner */}
      <PromoBanner />

      {/* 5. New Arrivals */}
      <NewArrivals />
    </div>
  );
}