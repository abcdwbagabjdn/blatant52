"use client"

import { useState, useRef, useEffect, useMemo } from "react"
import Image from "next/image"
import Link from "next/link"
import { MapPin, Users, ChevronLeft, ChevronRight, Search, Star } from "lucide-react"
import { useLanguage } from "@/lib/language-context"
import { ScrollReveal } from "./scrollReveal"
import { useScrollScale } from "@/hooks/useScrollScale"
import "./featured-venues.css"

type VenueCategory = "all" | "apartments" | "villas" | "rooftops" | "studios"

interface Venue {
  id: number
  nameKey: string
  locationKey: string
  price: number
  guests: number
  image: string
  images: string[]
  rating: number
  reviews: number
  category: Exclude<VenueCategory, "all">
  isPopular?: boolean
}

const venues: Venue[] = [
  {
    id: 1,
    nameKey: "skylinePenthouse" as const,
    locationKey: "vakeTbilisi" as const,
    price: 450,
    guests: 30,
    image: "/images/venues/skyline-penthouse.jpg",
    images: [
      "/images/venues/skyline-penthouse.jpg",
      "/images/venues/mountain-retreat.jpg",
      "/images/venues/rooftop-terrace.jpg",
      "/images/venues/garden-villa.jpg",
      "/images/venues/seaside-villa.jpg",
    ],
    rating: 4.8,
    reviews: 142,
    category: "rooftops",
    isPopular: true,
  },
  {
    id: 2,
    nameKey: "gardenVilla" as const,
    locationKey: "saburtaloTbilisi" as const,
    price: 680,
    guests: 50,
    image: "/images/venues/garden-villa.jpg",
    images: [
      "/images/venues/garden-villa.jpg",
      "/images/venues/skyline-penthouse.jpg",
      "/images/venues/seaside-villa.jpg",
      "/images/venues/rooftop-terrace.jpg",
      "/images/venues/loft-studio.jpg",
    ],
    rating: 4.9,
    reviews: 189,
    category: "villas",
    isPopular: true,
  },
  {
    id: 4,
    nameKey: "loftStudio" as const,
    locationKey: "veraTbilisi" as const,
    price: 280,
    guests: 20,
    image: "/images/venues/loft-studio.jpg",
    images: [
      "/images/venues/loft-studio.jpg",
      "/images/venues/skyline-penthouse.jpg",
      "/images/venues/garden-villa.jpg",
      "/images/venues/seaside-villa.jpg",
      "/images/venues/rooftop-terrace.jpg",
    ],
    rating: 4.6,
    reviews: 98,
    category: "studios",
  },
  {
    id: 5,
    nameKey: "seasideVilla" as const,
    locationKey: "batumi" as const,
    price: 890,
    guests: 60,
    image: "/images/venues/seaside-villa.jpg",
    images: [
      "/images/venues/seaside-villa.jpg",
      "/images/venues/mountain-retreat.jpg",
      "/images/venues/skyline-penthouse.jpg",
      "/images/venues/garden-villa.jpg",
      "/images/venues/rooftop-terrace.jpg",
    ],
    rating: 4.7,
    reviews: 156,
    category: "villas",
  },
  {
    id: 6,
    nameKey: "mountainRetreat" as const,
    locationKey: "borjomi" as const,
    price: 520,
    guests: 35,
    image: "/images/venues/mountain-retreat.jpg",
    images: [
      "/images/venues/mountain-retreat.jpg",
      "/images/venues/seaside-villa.jpg",
      "/images/venues/skyline-penthouse.jpg",
      "/images/venues/garden-villa.jpg",
      "/images/venues/loft-studio.jpg",
    ],
    rating: 4.5,
    reviews: 67,
    category: "apartments",
  },
]

const categories: { value: VenueCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "apartments", label: "Apartments" },
  { value: "villas", label: "Villas" },
  { value: "rooftops", label: "Rooftops" },
  { value: "studios", label: "Studios" },
]

export function FeaturedVenues() {
  const { t } = useLanguage()
  const { ref: headingRef, scale } = useScrollScale({ minScale: 0.95, maxScale: 1.05 })
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isMobile, setIsMobile] = useState(false)
  const sliderRef = useRef<HTMLDivElement>(null)
  const [desktopIndex, setDesktopIndex] = useState(0)
  const desktopSliderRef = useRef<HTMLDivElement>(null)
  const [activeCategory, setActiveCategory] = useState<VenueCategory>("all")
  const [visibleCardIds, setVisibleCardIds] = useState<Set<number>>(new Set())
  const [isFiltering, setIsFiltering] = useState(false)
  const [indicatorStyle, setIndicatorStyle] = useState({ width: 0, left: 0 })
  const filterContainerRef = useRef<HTMLDivElement>(null)
  const cardsPerView = 3 // Desktop cards count

  const filteredVenues = useMemo(
    () => (activeCategory === "all" ? venues : venues.filter((venue) => venue.category === activeCategory)),
    [activeCategory],
  )

  const handleCategoryChange = (category: VenueCategory) => {
    setIsFiltering(true)
    setActiveCategory(category)
    setDesktopIndex(0)
    setCurrentIndex(0)
    setTimeout(() => setIsFiltering(false), 600)
  }

  // -------------------------------
  // Reveal cards once when they enter the slider viewport
  // -------------------------------
  useEffect(() => {
    const sliderElement = desktopSliderRef.current
    if (!sliderElement) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return

          const id = Number(entry.target.getAttribute("data-venue-id") || "0")
          setVisibleCardIds((prev) => {
            if (prev.has(id)) return prev
            const next = new Set(prev)
            next.add(id)
            return next
          })
          observer.unobserve(entry.target)
        })
      },
      {
        root: sliderElement,
        threshold: 0.35,
        rootMargin: "0px",
      },
    )

    const cardElements = Array.from(sliderElement.querySelectorAll("[data-venue-id]"))
    cardElements.forEach((cardElement) => observer.observe(cardElement))

    return () => observer.disconnect()
  }, [filteredVenues])
  // -------------------------------
  // Mobile/desktop detection
  // -------------------------------
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // -------------------------------
  // Filter indicator
  // -------------------------------
  useEffect(() => {
    if (filterContainerRef.current) {
      const activeButton = filterContainerRef.current.querySelector('[data-active="true"]') as HTMLElement
      if (activeButton) {
        const { offsetWidth, offsetLeft } = activeButton
        setIndicatorStyle({ width: offsetWidth, left: offsetLeft })
      }
    }
  }, [activeCategory])

  // -------------------------------
  // Scroll handling
  // -------------------------------
  const handleScroll = () => {
    if (sliderRef.current) {
      const cardWidth = sliderRef.current.scrollWidth / filteredVenues.length
      const newIndex = Math.round(sliderRef.current.scrollLeft / cardWidth)
      if (newIndex !== currentIndex) setCurrentIndex(newIndex)
    }
  }

  const scrollToIndex = (index: number) => {
    if (sliderRef.current) {
      const cardWidth = sliderRef.current.scrollWidth / filteredVenues.length
      sliderRef.current.scrollTo({
        left: cardWidth * index,
        behavior: "smooth",
      })
      setCurrentIndex(index)
    }
  }

  const scrollDesktopToIndex = (index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, filteredVenues.length - cardsPerView))
    setDesktopIndex(clampedIndex)
    if (desktopSliderRef.current) {
      const cardWidth = desktopSliderRef.current.scrollWidth / filteredVenues.length
      desktopSliderRef.current.scrollTo({
        left: cardWidth * clampedIndex,
        behavior: "smooth",
      })
    }
  }

  const handleDesktopScroll = () => {
    if (desktopSliderRef.current) {
      const cardWidth = desktopSliderRef.current.scrollWidth / filteredVenues.length
      const newIndex = Math.round(desktopSliderRef.current.scrollLeft / cardWidth)
      if (newIndex !== desktopIndex) setDesktopIndex(newIndex)
    }
  }

  const canScrollLeft = desktopIndex > 0
  const canScrollRight = desktopIndex < filteredVenues.length - cardsPerView

  return (
    <section
      id="venues"
      className="py-32 px-6 lg:px-8 pt-24 md:pt-40 pb-20 md:pb-32 relative z-[1] section-soft-blue overflow-visible"
    >

      <div className="max-w-7xl mx-auto relative overflow-visible">
        {/* Heading */}
        <ScrollReveal animation="up" className="relative z-30">
          <div className="text-center mb-8 md:mb-12 relative w-fit mx-auto">
            <div className="title-underline relative">
              <h2
                className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground text-balance relative z-10"
                style={{ fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif", letterSpacing: "-0.02em" }}
              >
                {t.venues.title}
              </h2>
            </div>
          </div>
        </ScrollReveal>

        {/* Category filters */}
        <ScrollReveal animation="up" className="relative z-20">
          <div className="mx-auto mb-12 flex w-fit flex-wrap items-center justify-center gap-3 rounded-2xl bg-white px-6 py-4 text-center md:mb-16">
            <div ref={filterContainerRef} className="filter-buttons-container relative flex flex-wrap gap-3 justify-center items-center">
              <div
                className="filter-indicator absolute top-0 h-full rounded-lg bg-[#4a5f7f] pointer-events-none"
                style={{
                  width: `${indicatorStyle.width}px`,
                  left: `${indicatorStyle.left}px`,
                  zIndex: 0,
                  transition: "width 350ms cubic-bezier(0.4, 0, 0.2, 1), left 350ms cubic-bezier(0.4, 0, 0.2, 1)"
                }}
              />
              {categories.map((cat, index) => (
                <button
                  key={cat.value}
                  data-active={activeCategory === cat.value}
                  onClick={() => handleCategoryChange(cat.value)}
                  className={`px-5 py-2 rounded-lg font-semibold text-sm transition-all duration-300 ease-out cursor-pointer relative z-10 animate-filter-button-cascade ${
                    activeCategory === cat.value
                      ? "text-white hover:scale-105"
                      : "text-foreground bg-transparent hover:bg-foreground/5 hover:scale-105"
                  }`}
                  style={{
                    animationDelay: `${index * 50}ms`
                  }}
                >
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="hidden md:block w-px h-8 bg-border/30 mx-1" />
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 px-8 py-3 bg-[#4a5f7f] text-white font-semibold text-base rounded-lg transition-all duration-300 ease-out cursor-pointer hover:scale-105"
            >
              <Search className="w-5 h-5" />
              {t.venues.browseAll || "Browse All Venues"}
            </Link>
          </div>
        </ScrollReveal>

        {/* Desktop Slider */}
        {!isMobile && (
          <ScrollReveal animation="up" className="relative z-20">
            <div className="cards-background animate-cards-container relative mx-auto w-full max-w-[1400px] rounded-[48px] border border-border/60 bg-gradient-to-b from-secondary/75 to-secondary/60 py-8 md:py-10" style={{ overflow: "visible", boxShadow: "none" }}>

              {/* Slider navigation buttons */}
              <button
                onClick={() => scrollDesktopToIndex(desktopIndex - 1)}
                disabled={!canScrollLeft}
                className="absolute -left-8 top-1/2 -translate-y-1/2 p-5 rounded-full bg-[#4a5f7f] text-white hover:bg-[#3a4f6f] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer hover:scale-[1.15]"
                style={{ boxShadow: "none", zIndex: 100 }}
              >
                <ChevronLeft className="w-8 h-8" />
              </button>

              <div className="relative flex justify-center px-5" style={{ overflowX: "visible", overflowY: "visible", margin: "0 -8px" }}>
                <div
                  ref={desktopSliderRef}
                  onScroll={handleDesktopScroll}
                  className={`flex gap-4 overflow-x-auto scroll-smooth ${filteredVenues.length < cardsPerView ? "justify-center" : ""}`}
                  style={{
                    scrollbarWidth: "none",
                    msOverflowStyle: "none",
                    scrollSnapType: "x mandatory",
                    overflowY: "visible",
                    width: "100%",
                    paddingTop: "16px",
                    paddingBottom: "16px",
                    margin: "0 8px",
                  }}
                >
                  {filteredVenues.map((venue, index) => {
                    const isVisible = visibleCardIds.has(venue.id)
                    return (
                      <div
                        key={venue.id}
                        data-venue-id={venue.id}
                        className={`group relative flex-shrink-0 transition-opacity duration-500 ease-out ${
  isFiltering ? "scale-95 opacity-0" : "scale-100 opacity-100"
} ${isVisible ? "animate-venue-card-enter" : "opacity-0"}`}
                        style={{
                          flex: "0 0 calc(100% / 3 - 10.67px)",
                          paddingRight: "16px",
                          paddingTop: "8px",
                          paddingBottom: "8px",
                          scrollSnapAlign: "start",
                          animationDelay: isVisible && !isFiltering ? `${100 + index * 120}ms` : undefined,
                          perspective: "1000px",
                          willChange: "transform, opacity, filter",
                        }}
                      >
                        <div className="venues-slider-card relative h-full rounded-[28px] border border-border/70 bg-card shadow-[0_10px_30px_rgba(0,0,0,0.04)]" style={{ overflow: "visible" }}>
                          <div className="relative aspect-[5/4] bg-muted rounded-[28px]" style={{ overflow: "hidden" }}>
                            <Image
                              src={venue.image || "/placeholder.svg"}
                              alt={t.venueData[venue.nameKey]}
                              fill
                              className="object-cover transition-transform duration-500 rounded-[28px] group-hover:scale-105"
                              loading="lazy"
                              sizes="(min-width: 768px) 33vw, 85vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                          </div>

                          <div className="p-7">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-xl font-bold text-foreground flex-1">{t.venueData[venue.nameKey]}</h3>
                            </div>

                            <div className="flex items-center gap-1.5 mt-2 text-muted-foreground">
                              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                              <span className="text-sm font-semibold text-foreground">{venue.rating}</span>
                              <span className="text-sm text-muted-foreground">({venue.reviews})</span>
                            </div>

                            <div className="flex items-center gap-1.5 mt-3 text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span className="text-sm font-medium">{t.venueData[venue.locationKey]}</span>
                            </div>

                            <div className="flex items-center justify-between mt-7">
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Users className="w-4 h-4" />
                                <span className="text-sm font-medium">
                                  {t.venues.upToGuests.replace("{count}", venue.guests.toString())}
                                </span>
                              </div>

                              <div className="text-right">
                                <span className="text-xl font-bold text-foreground">${venue.price}</span>
                                <span className="text-sm text-muted-foreground font-medium">{t.venues.perNight}</span>
                              </div>
                            </div>

                            <Link
                              href={`/venues/${venue.id}`}
                              className="w-full mt-7 py-3.5 px-6 rounded-2xl border border-border text-foreground font-semibold cursor-pointer transition-all duration-300 hover:bg-foreground hover:text-background block text-center"
                            >
                              {t.venues.viewDetails}
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={() => scrollDesktopToIndex(desktopIndex + 1)}
                disabled={!canScrollRight}
                className="absolute -right-8 top-1/2 -translate-y-1/2 p-5 rounded-full bg-[#4a5f7f] text-white hover:bg-[#3a4f6f] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer hover:scale-[1.15]"
                style={{ boxShadow: "none", zIndex: 100 }}
              >
                <ChevronRight className="w-8 h-8" />
              </button>

              <div className="mt-8 flex items-center justify-center gap-2">
                {Array.from({ length: Math.max(0, filteredVenues.length - cardsPerView + 1) }).map((_, index) => (
                  <button
                    key={index}
                    onClick={() => scrollDesktopToIndex(index)}
                    className="flex w-6 cursor-pointer justify-center"
                  >
                    <span
                      className={`h-2 rounded-full transition-all ${
                        index === desktopIndex ? "w-6 bg-foreground" : "w-2 bg-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  )
}
