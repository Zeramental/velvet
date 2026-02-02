"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import { createClient } from "@/utils/supabase/client";

type MarketingSlide = {
  id: string;
  headline: string;
  subheadline?: string;
  cta_text?: string;
  cta_url?: string;
  image_path: string;
  sort_order: number;
};

export function HeroBanner() {
  const [slides, setSlides] = useState<MarketingSlide[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true },
    [Autoplay({ delay: 5000, stopOnInteraction: false })]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    loadSlides();
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => {
      setSelectedIndex(emblaApi.selectedScrollSnap());
    };

    emblaApi.on("select", onSelect);
    onSelect();

    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  const loadSlides = async () => {
    try {
      const supabase = createClient();
      
      const { data, error } = await supabase
        .from("marketing_slides")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });

      if (error) {
        console.error("Error loading slides:", error);
        return;
      }

      setSlides(data || []);
    } catch (error) {
      console.error("Error loading slides:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  const getImageUrl = (imagePath: string) => {
    const supabase = createClient();
    const { data } = supabase.storage.from("marketing-assets").getPublicUrl(imagePath);
    return data.publicUrl;
  };

  if (isLoading) return null;
  
  // Fallback: If no marketing slides, show latest character (Seraphina)
  if (slides.length === 0) {
    return (
      <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)]">
        {/* Mobile: Stack layout */}
        <div className="md:hidden flex flex-col">
          {/* Image on top */}
          <div 
            className="relative aspect-video bg-cover bg-center"
            style={{
              backgroundImage: `url('/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg')`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
          </div>
          {/* Text below */}
          <div className="p-6 bg-black/40 backdrop-blur-xl">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/70 mb-2">
              Featured Character
            </p>
            <h2 className="text-xl font-bold text-white mb-2">
              She&apos;s waiting in the car.
            </h2>
            <p className="text-sm text-white/90 mb-1 font-medium">
              Seraphina Vance
            </p>
            <p className="text-xs text-white/75 mb-4">
              The Billionaire Matriarch. She buys what she wants. Do you want to be owned?
            </p>
            <Link
              href="/character/4"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 animate-pulse"
            >
              Get in the Passenger Seat
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Desktop: Original layout */}
        <div 
          className="hidden md:block relative aspect-[21/9] bg-cover bg-center"
          style={{
            backgroundImage: `url('/Wabi_sabi_make_her_sitting_inside_of_her_carbon_Mansory_Bugatti_Chiron._kee_a8662831-d75f-48c7-b22c-3679ab3857b2.jpg')`,
          }}
        >
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          
          {/* Glassmorphism Text Container */}
          <div className="absolute inset-0 flex items-center">
            <div className="relative z-10 px-8 py-10">
              <div className="backdrop-blur-xl bg-black/30 rounded-2xl border border-white/20 p-8 max-w-lg shadow-[0_0_30px_rgba(0,0,0,0.5)]">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-white/70 mb-2">
                  Featured Character
                </p>
                <h2 className="text-3xl font-bold text-white mb-3">
                  She&apos;s waiting in the car.
                </h2>
                <p className="text-base text-white/90 mb-1 font-medium">
                  Seraphina Vance
                </p>
                <p className="text-sm text-white/75 mb-6">
                  The Billionaire Matriarch. She buys what she wants. Do you want to be owned?
                </p>
                <Link
                  href="/character/4"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.7)]"
                >
                  Get in the Passenger Seat
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Single slide - render as static banner
  if (slides.length === 1) {
    const slide = slides[0];
    return (
      <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)]">
        <div
          className="relative aspect-[21/9] bg-cover bg-center"
          style={{
            backgroundImage: `url(${getImageUrl(slide.image_path)})`,
          }}
        >
          {/* Dark gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
          
          {/* Content */}
          <div className="absolute inset-0 flex items-center">
            <div className="relative z-10 px-6 md:px-12 py-8 md:py-12 max-w-3xl">
              <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-3 md:mb-4">
                {slide.headline}
              </h1>
              {slide.subheadline && (
                <p className="text-base md:text-lg lg:text-xl text-white/90 mb-6 md:mb-8">
                  {slide.subheadline}
                </p>
              )}
              {slide.cta_text && slide.cta_url && (
                <Link
                  href={slide.cta_url}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 md:px-8 md:py-4 text-sm md:text-base font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.7)]"
                >
                  {slide.cta_text}
                  <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Multiple slides - render as carousel
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.8)] group">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide) => (
            <div key={slide.id} className="flex-[0_0_100%] min-w-0">
                <div
                  className="relative aspect-[21/9] bg-cover bg-center"
                  style={{
                    backgroundImage: `url(${getImageUrl(slide.image_path)})`,
                  }}
                >
                  {/* Dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
                  
                  {/* Content */}
                  <div className="absolute inset-0 flex items-center">
                    <div className="relative z-10 px-6 md:px-12 py-8 md:py-12 max-w-3xl">
                      <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-3 md:mb-4">
                        {slide.headline}
                      </h1>
                      {slide.subheadline && (
                        <p className="text-base md:text-lg lg:text-xl text-white/90 mb-6 md:mb-8">
                          {slide.subheadline}
                        </p>
                      )}
                      {slide.cta_text && slide.cta_url && (
                        <Link
                          href={slide.cta_url}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 md:px-8 md:py-4 text-sm md:text-base font-medium text-white shadow-[0_0_20px_rgba(168,85,247,0.5)] transition hover:from-purple-500 hover:to-pink-500 hover:shadow-[0_0_30px_rgba(168,85,247,0.7)]"
                        >
                          {slide.cta_text}
                          <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={scrollPrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        onClick={scrollNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white transition"
        aria-label="Next slide"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Dots Navigation */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollTo(index)}
            className={`h-2 rounded-full transition-all ${
              index === selectedIndex
                ? "w-8 bg-white"
                : "w-2 bg-white/50 hover:bg-white/75"
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
