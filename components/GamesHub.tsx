"use client";
import ThreeFashionArcade from "@/components/ThreeFashionArcade";
export default function GamesHub({sector}:{sector:"storefront"|"admin"|"breezia"}) {
  return <ThreeFashionArcade sector={sector}/>;
}
