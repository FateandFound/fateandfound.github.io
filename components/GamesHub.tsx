"use client";
import ArcadeWorlds from "@/components/ArcadeWorlds";
export default function GamesHub({sector}:{sector:"storefront"|"admin"|"breezia"}){return <ArcadeWorlds sector={sector}/>;}
