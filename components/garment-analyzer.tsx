"use client"

import type React from "react"

import { useState, useRef, useEffect, useCallback } from "react"
import {
  Camera,
  Upload,
  Droplet,
  Thermometer,
  Clock,
  Shirt,
  Trash2,
  Loader2,
  AlertTriangle,
  Info,
  CheckCircle,
  Microscope,
  Zap,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

// Define fabric types and their properties with more accurate data
const FABRIC_TYPES = {
  cotton: {
    name: "Cotton",
    waterUsage: { low: 2.8, medium: 4.5, high: 6.2 }, // liters per kg (more accurate)
    temperature: { cold: 20, warm: 30, hot: 40 }, // degrees Celsius
    cycleTime: { quick: 20, normal: 30, intensive: 45 }, // minutes
    detergentAmount: { light: 15, normal: 25, heavy: 35 }, // ml
    characteristics: ["Natural fiber", "Breathable", "Absorbent", "Soft", "Durable"],
    textures: ["Smooth", "Soft", "Matte"],
    environmentalImpact: {
      waterFootprint: "High",
      energyConsumption: "Medium",
      biodegradability: "High",
      ecoFriendlyAlternative: "Organic cotton uses less water and no pesticides",
    },
  },
  silk: {
    name: "Silk",
    waterUsage: { low: 1.8, medium: 2.5, high: 3.5 },
    temperature: { cold: 20, warm: 25, hot: 30 },
    cycleTime: { quick: 15, normal: 20, intensive: 30 },
    detergentAmount: { light: 10, normal: 15, heavy: 20 },
    characteristics: ["Natural protein fiber", "Luxurious", "Lightweight", "Temperature-regulating", "Delicate"],
    textures: ["Smooth", "Shiny", "Soft"],
    environmentalImpact: {
      waterFootprint: "Medium",
      energyConsumption: "Low",
      biodegradability: "High",
      ecoFriendlyAlternative: "Peace silk is produced without harming silkworms",
    },
  },
  wool: {
    name: "Wool",
    waterUsage: { low: 2.2, medium: 3.5, high: 4.8 },
    temperature: { cold: 20, warm: 25, hot: 30 },
    cycleTime: { quick: 15, normal: 25, intensive: 35 },
    detergentAmount: { light: 10, normal: 20, heavy: 25 },
    characteristics: ["Natural protein fiber", "Warm", "Moisture-wicking", "Odor-resistant", "Durable"],
    textures: ["Rough", "Thick", "Fuzzy"],
    environmentalImpact: {
      waterFootprint: "Medium",
      energyConsumption: "Medium",
      biodegradability: "High",
      ecoFriendlyAlternative: "Recycled wool reduces environmental impact",
    },
  },
  polyester: {
    name: "Polyester",
    waterUsage: { low: 1.8, medium: 3.0, high: 4.5 },
    temperature: { cold: 20, warm: 30, hot: 40 },
    cycleTime: { quick: 15, normal: 25, intensive: 35 },
    detergentAmount: { light: 15, normal: 25, heavy: 30 },
    characteristics: ["Synthetic fiber", "Wrinkle-resistant", "Quick-drying", "Durable", "Lightweight"],
    textures: ["Smooth", "Shiny", "Stretchy"],
    environmentalImpact: {
      waterFootprint: "Low",
      energyConsumption: "High",
      biodegradability: "Low",
      ecoFriendlyAlternative: "Recycled polyester from plastic bottles reduces waste",
    },
  },
  linen: {
    name: "Linen",
    waterUsage: { low: 2.5, medium: 4.2, high: 5.8 },
    temperature: { cold: 20, warm: 30, hot: 40 },
    cycleTime: { quick: 20, normal: 30, intensive: 40 },
    detergentAmount: { light: 15, normal: 25, heavy: 35 },
    characteristics: ["Natural fiber", "Breathable", "Absorbent", "Gets softer with use", "Natural cooling"],
    textures: ["Rough", "Textured", "Matte"],
    environmentalImpact: {
      waterFootprint: "Medium",
      energyConsumption: "Low",
      biodegradability: "High",
      ecoFriendlyAlternative: "Organic linen is grown without pesticides",
    },
  },
  denim: {
    name: "Denim",
    waterUsage: { low: 3.2, medium: 5.0, high: 6.8 },
    temperature: { cold: 20, warm: 30, hot: 40 },
    cycleTime: { quick: 25, normal: 35, intensive: 50 },
    detergentAmount: { light: 20, normal: 30, heavy: 40 },
    characteristics: ["Cotton-based", "Sturdy", "Durable", "Versatile", "Ages uniquely"],
    textures: ["Rough", "Thick", "Textured"],
    environmentalImpact: {
      waterFootprint: "Very High",
      energyConsumption: "High",
      biodegradability: "Medium",
      ecoFriendlyAlternative: "Recycled denim or low-water production methods",
    },
  },
  nylon: {
    name: "Nylon",
    waterUsage: { low: 1.8, medium: 2.8, high: 3.8 },
    temperature: { cold: 20, warm: 30, hot: 35 },
    cycleTime: { quick: 15, normal: 25, intensive: 35 },
    detergentAmount: { light: 15, normal: 20, heavy: 30 },
    characteristics: ["Synthetic fiber", "Strong", "Elastic", "Lightweight", "Quick-drying"],
    textures: ["Smooth", "Shiny", "Stretchy"],
    environmentalImpact: {
      waterFootprint: "Low",
      energyConsumption: "High",
      biodegradability: "Low",
      ecoFriendlyAlternative: "Recycled nylon from fishing nets and carpets",
    },
  },
  rayon: {
    name: "Rayon",
    waterUsage: { low: 2.2, medium: 3.5, high: 4.5 },
    temperature: { cold: 20, warm: 25, hot: 30 },
    cycleTime: { quick: 15, normal: 25, intensive: 35 },
    detergentAmount: { light: 10, normal: 20, heavy: 25 },
    characteristics: ["Semi-synthetic fiber", "Soft", "Breathable", "Drapes well", "Absorbent"],
    textures: ["Smooth", "Soft", "Silky"],
    environmentalImpact: {
      waterFootprint: "Medium",
      energyConsumption: "Medium",
      biodegradability: "Medium",
      ecoFriendlyAlternative: "Lyocell (Tencel) is produced with less toxic chemicals",
    },
  },
  acrylic: {
    name: "Acrylic",
    waterUsage: { low: 1.5, medium: 2.5, high: 3.5 },
    temperature: { cold: 20, warm: 30, hot: 40 },
    cycleTime: { quick: 15, normal: 25, intensive: 35 },
    detergentAmount: { light: 15, normal: 25, heavy: 30 },
    characteristics: ["Synthetic fiber", "Wool-like", "Lightweight", "Warm", "Colorfast"],
    textures: ["Fuzzy", "Soft", "Bulky"],
    environmentalImpact: {
      waterFootprint: "Low",
      energyConsumption: "High",
      biodegradability: "Low",
      ecoFriendlyAlternative: "Natural wool or recycled acrylic",
    },
  },
  cashmere: {
    name: "Cashmere",
    waterUsage: { low: 1.5, medium: 2.2, high: 3.0 },
    temperature: { cold: 20, warm: 25, hot: 30 },
    cycleTime: { quick: 10, normal: 15, intensive: 20 },
    detergentAmount: { light: 8, normal: 12, heavy: 18 },
    characteristics: ["Natural luxury fiber", "Extremely soft", "Lightweight", "Warm", "Delicate"],
    textures: ["Ultra-soft", "Fine", "Smooth"],
    environmentalImpact: {
      waterFootprint: "Medium",
      energyConsumption: "Low",
      biodegradability: "High",
      ecoFriendlyAlternative: "Recycled cashmere or sustainably sourced cashmere",
    },
  },
  leather: {
    name: "Leather",
    waterUsage: { low: 0, medium: 0, high: 0 }, // Special care, not typically washed with water
    temperature: { cold: 0, warm: 0, hot: 0 },
    cycleTime: { quick: 0, normal: 0, intensive: 0 },
    detergentAmount: { light: 0, normal: 0, heavy: 0 },
    characteristics: ["Animal hide", "Durable", "Water-resistant", "Ages well", "Requires special care"],
    textures: ["Smooth", "Textured", "Grainy"],
    environmentalImpact: {
      waterFootprint: "Very High",
      energyConsumption: "High",
      biodegradability: "Medium",
      ecoFriendlyAlternative: "Plant-based leather alternatives or recycled leather",
    },
  },
}

// Define stain types and their treatment methods with more accurate data
const STAIN_TYPES = {
  food: {
    name: "Food Stain",
    treatment: "Pre-treat with enzyme-based stain remover, then wash in warm water.",
    detergentMultiplier: 1.2,
    temperaturePreference: "warm",
    cyclePreference: "normal",
    commonColors: ["brown", "red", "yellow", "orange"],
    specificTreatments: {
      tomato: "Rinse with cold water, apply dish soap, then wash normally.",
      curry: "Pre-treat with vinegar solution, then wash with enzyme detergent.",
      chocolate: "Scrape off excess, pre-treat with enzyme cleaner, wash in warm water.",
    },
    environmentalImpact: {
      chemicalUse: "Medium",
      waterUse: "Medium",
      ecoAlternative: "Use biodegradable dish soap and cold water pre-treatment",
    },
  },
  oil: {
    name: "Oil/Grease",
    treatment: "Apply dish soap directly to stain, let sit for 5 minutes, then wash in hot water.",
    detergentMultiplier: 1.3,
    temperaturePreference: "hot",
    cyclePreference: "intensive",
    commonColors: ["yellow", "clear", "brown"],
    specificTreatments: {
      cooking: "Apply baking soda to absorb excess oil, then treat with dish soap.",
      automotive: "Use degreaser specifically designed for automotive grease.",
      cosmetic: "Apply makeup remover first, then treat with dish soap.",
    },
    environmentalImpact: {
      chemicalUse: "High",
      waterUse: "High",
      ecoAlternative: "Use plant-based degreasers instead of chemical solvents",
    },
  },
  ink: {
    name: "Ink",
    treatment: "Dab with rubbing alcohol before washing in cold water.",
    detergentMultiplier: 1.1,
    temperaturePreference: "cold",
    cyclePreference: "normal",
    commonColors: ["blue", "black", "red"],
    specificTreatments: {
      ballpoint: "Apply rubbing alcohol or hand sanitizer, blot, don't rub.",
      permanent: "Apply acetone-based nail polish remover (test on hidden area first).",
      fountain: "Rinse immediately with cold water, then treat with mild detergent.",
    },
    environmentalImpact: {
      chemicalUse: "Medium",
      waterUse: "Low",
      ecoAlternative: "Use lemon juice as a natural alternative for some ink stains",
    },
  },
  blood: {
    name: "Blood",
    treatment: "Rinse with cold water immediately, apply hydrogen peroxide, then wash in cold water.",
    detergentMultiplier: 1.2,
    temperaturePreference: "cold",
    cyclePreference: "normal",
    commonColors: ["red", "brown", "rust"],
    specificTreatments: {
      fresh: "Rinse immediately with cold water, never hot.",
      dried: "Soak in cold salt water before treating with hydrogen peroxide.",
      set: "Use enzyme cleaner specifically designed for protein stains.",
    },
    environmentalImpact: {
      chemicalUse: "Medium",
      waterUse: "Medium",
      ecoAlternative: "Use cold water soaking and enzyme-based detergents",
    },
  },
  grass: {
    name: "Grass",
    treatment: "Pre-treat with enzyme cleaner, then wash in warm water.",
    detergentMultiplier: 1.2,
    temperaturePreference: "warm",
    cyclePreference: "normal",
    commonColors: ["green", "yellow-green"],
    specificTreatments: {
      fresh: "Pre-treat immediately with enzyme cleaner or rubbing alcohol.",
      dried: "Scrub gently with detergent solution before washing.",
      stubborn: "Apply white vinegar and baking soda paste before washing.",
    },
    environmentalImpact: {
      chemicalUse: "Medium",
      waterUse: "Medium",
      ecoAlternative: "White vinegar diluted with equal parts water",
    },
  },
  sweat: {
    name: "Sweat",
    treatment: "Pre-treat with white vinegar, then wash in warm water.",
    detergentMultiplier: 1.1,
    temperaturePreference: "warm",
    cyclePreference: "normal",
    commonColors: ["yellow", "gray", "white"],
    specificTreatments: {
      fresh: "Rinse with cold water, then wash normally.",
      yellowed: "Soak in vinegar solution before washing.",
      old: "Make paste with baking soda, hydrogen peroxide, and water.",
    },
    environmentalImpact: {
      chemicalUse: "Low",
      waterUse: "Medium",
      ecoAlternative: "White vinegar and lemon juice mixture",
    },
  },
  makeup: {
    name: "Makeup",
    treatment: "Pre-treat with makeup remover or dish soap, then wash in warm water.",
    detergentMultiplier: 1.2,
    temperaturePreference: "warm",
    cyclePreference: "normal",
    commonColors: ["beige", "pink", "brown", "black"],
    specificTreatments: {
      foundation: "Use makeup remover wipe first, then pre-treat with dish soap.",
      lipstick: "Apply dish soap directly and gently rub fabric together.",
      mascara: "Use oil-based makeup remover, then wash with dish soap.",
    },
    environmentalImpact: {
      chemicalUse: "Medium",
      waterUse: "Medium",
      ecoAlternative: "Use plant-based makeup removers and soaps",
    },
  },
  wine: {
    name: "Wine",
    treatment: "Blot with club soda, apply salt, then wash in cold water.",
    detergentMultiplier: 1.2,
    temperaturePreference: "cold",
    cyclePreference: "normal",
    commonColors: ["red", "purple", "pink"],
    specificTreatments: {
      red: "Blot immediately, apply salt, then rinse with cold water.",
      white: "Rinse with cold water, then wash normally.",
      dried: "Soak in oxygen-based bleach solution before washing.",
    },
    environmentalImpact: {
      chemicalUse: "Low",
      waterUse: "Medium",
      ecoAlternative: "Club soda is an effective and environmentally friendly first response",
    },
  },
  coffee: {
    name: "Coffee/Tea",
    treatment: "Rinse with cold water, apply vinegar solution, then wash in warm water.",
    detergentMultiplier: 1.1,
    temperaturePreference: "warm",
    cyclePreference: "normal",
    commonColors: ["brown", "tan"],
    specificTreatments: {
      fresh: "Rinse immediately with cold water from the back of the stain.",
      with_milk: "Use enzyme cleaner to break down milk proteins.",
      dried: "Soak in vinegar and water solution before washing.",
    },
    environmentalImpact: {
      chemicalUse: "Low",
      waterUse: "Medium",
      ecoAlternative: "Baking soda paste can be an effective and eco-friendly alternative",
    },
  },
  mud: {
    name: "Mud/Dirt",
    treatment: "Let dry completely, brush off excess, then wash in warm water.",
    detergentMultiplier: 1.2,
    temperaturePreference: "warm",
    cyclePreference: "intensive",
    commonColors: ["brown", "red-brown", "gray-brown"],
    specificTreatments: {
      wet: "Allow to dry completely before treating.",
      clay: "Scrape off dried clay, then pre-treat with detergent solution.",
      sandy: "Shake off excess sand, then wash normally.",
    },
    environmentalImpact: {
      chemicalUse: "Low",
      waterUse: "Medium",
      ecoAlternative: "Brush off as much as possible when dry to minimize water usage",
    },
  },
  rust: {
    name: "Rust",
    treatment: "Apply lemon juice and salt, let sit in the sun, then wash.",
    detergentMultiplier: 1.2,
    temperaturePreference: "warm",
    cyclePreference: "normal",
    commonColors: ["orange", "brown", "reddish-brown"],
    specificTreatments: {
      fresh: "Apply lemon juice and salt, let sit in sunlight.",
      old: "Use commercial rust remover (test on hidden area first).",
      light: "Apply white vinegar, let sit, then wash normally.",
    },
    environmentalImpact: {
      chemicalUse: "Medium",
      waterUse: "Low",
      ecoAlternative: "Lemon juice and salt is a natural rust remover",
    },
  },
  mildew: {
    name: "Mildew",
    treatment: "Pre-treat with vinegar solution, then wash in hot water with bleach (if safe for fabric).",
    detergentMultiplier: 1.3,
    temperaturePreference: "hot",
    cyclePreference: "intensive",
    commonColors: ["green", "black", "gray"],
    specificTreatments: {
      light: "Apply vinegar solution, let sit, then wash.",
      severe: "Use oxygen bleach solution (if safe for fabric).",
      colored_fabrics: "Use borax solution instead of bleach.",
    },
    environmentalImpact: {
      chemicalUse: "High",
      waterUse: "High",
      ecoAlternative: "White vinegar and baking soda are effective natural alternatives",
    },
  },
}

// More accurate color to stain type mapping
const COLOR_TO_STAIN_MAP = {
  // Reds
  "rgb(128, 0, 0)": "blood", // dark red
  "rgb(139, 0, 0)": "blood", // dark red
  "rgb(165, 42, 42)": "food", // brown
  "rgb(178, 34, 34)": "blood", // firebrick red
  "rgb(220, 20, 60)": "blood", // crimson
  "rgb(255, 0, 0)": "blood", // red
  "rgb(255, 69, 0)": "food", // red-orange
  "rgb(255, 99, 71)": "food", // tomato red
  "rgb(128, 0, 32)": "wine", // burgundy
  "rgb(136, 8, 8)": "wine", // blood red

  // Browns
  "rgb(139, 69, 19)": "coffee", // saddle brown
  "rgb(160, 82, 45)": "coffee", // sienna
  "rgb(210, 105, 30)": "coffee", // chocolate
  "rgb(101, 67, 33)": "coffee", // dark brown
  "rgb(210, 180, 140)": "mud", // tan
  "rgb(222, 184, 135)": "mud", // burlywood
  "rgb(245, 245, 220)": "mud", // beige

  // Greens
  "rgb(0, 128, 0)": "grass", // green
  "rgb(34, 139, 34)": "grass", // forest green
  "rgb(50, 205, 50)": "grass", // lime green
  "rgb(107, 142, 35)": "grass", // olive drab
  "rgb(85, 107, 47)": "grass", // dark olive green
  "rgb(144, 238, 144)": "grass", // light green
  "rgb(152, 251, 152)": "grass", // pale green
  "rgb(143, 188, 143)": "grass", // dark sea green

  // Blues
  "rgb(0, 0, 128)": "ink", // navy
  "rgb(0, 0, 139)": "ink", // dark blue
  "rgb(0, 0, 205)": "ink", // medium blue
  "rgb(0, 0, 255)": "ink", // blue
  "rgb(25, 25, 112)": "ink", // midnight blue
  "rgb(65, 105, 225)": "ink", // royal blue
  "rgb(70, 130, 180)": "ink", // steel blue
  "rgb(100, 149, 237)": "ink", // cornflower blue

  // Purples
  "rgb(128, 0, 128)": "wine", // purple
  "rgb(139, 0, 139)": "wine", // dark magenta
  "rgb(148, 0, 211)": "wine", // dark violet
  "rgb(153, 50, 204)": "wine", // dark orchid
  "rgb(186, 85, 211)": "wine", // medium orchid
  "rgb(221, 160, 221)": "wine", // plum

  // Blacks
  "rgb(0, 0, 0)": "ink", // black
  "rgb(47, 79, 79)": "ink", // dark slate gray
  "rgb(105, 105, 105)": "ink", // dim gray

  // Yellows
  "rgb(255, 255, 0)": "food", // yellow
  "rgb(255, 215, 0)": "food", // gold
  "rgb(255, 165, 0)": "food", // orange
  "rgb(255, 140, 0)": "food", // dark orange
  "rgb(218, 165, 32)": "food", // goldenrod
  "rgb(240, 230, 140)": "sweat", // khaki
  "rgb(250, 250, 210)": "sweat", // light goldenrod

  // Pinks
  "rgb(255, 192, 203)": "makeup", // pink
  "rgb(255, 182, 193)": "makeup", // light pink
  "rgb(255, 105, 180)": "makeup", // hot pink
  "rgb(219, 112, 147)": "makeup", // pale violet red

  // Oranges
  "rgb(255, 127, 80)": "food", // coral
  "rgb(255, 160, 122)": "food", // light salmon
  "rgb(255, 69, 0)": "food", // orange red

  // Grays
  "rgb(128, 128, 128)": "sweat", // gray
  "rgb(169, 169, 169)": "sweat", // dark gray
  "rgb(192, 192, 192)": "sweat", // silver
  "rgb(211, 211, 211)": "sweat", // light gray

  // Rust colors
  "rgb(183, 65, 14)": "rust", // rust
  "rgb(203, 65, 11)": "rust", // rust red
  "rgb(204, 85, 0)": "rust", // dark orange-rust
  "rgb(215, 95, 65)": "rust", // light rust
}

// Texture to fabric type mapping for improved accuracy
const TEXTURE_TO_FABRIC_TYPE = {
  smooth: ["cotton", "silk", "polyester", "rayon"],
  rough: ["wool", "linen", "denim"],
  shiny: ["silk", "polyester", "nylon", "rayon"],
  matte: ["cotton", "wool", "linen", "denim"],
  stretchy: ["polyester", "nylon", "acrylic"],
  thick: ["denim", "wool", "leather"],
  thin: ["silk", "rayon", "cotton"],
  soft: ["cotton", "cashmere", "silk"],
  fuzzy: ["wool", "acrylic", "cashmere"],
  textured: ["linen", "denim", "leather"],
  grainy: ["leather", "denim"],
  silky: ["silk", "rayon"],
  bulky: ["wool", "acrylic"],
  fine: ["silk", "cashmere"],
}

// Common garment types to fabric mapping
const GARMENT_TO_FABRIC_TYPE = {
  shirt: ["cotton", "polyester", "linen", "silk"],
  "t-shirt": ["cotton", "polyester"],
  jeans: ["denim"],
  dress: ["cotton", "silk", "polyester", "rayon"],
  sweater: ["wool", "cotton", "polyester", "acrylic", "cashmere"],
  pants: ["cotton", "polyester", "wool", "denim"],
  jacket: ["cotton", "polyester", "denim", "wool", "leather"],
  underwear: ["cotton", "nylon", "polyester"],
  socks: ["cotton", "wool", "polyester", "nylon"],
  scarf: ["silk", "wool", "cotton", "cashmere"],
  blouse: ["silk", "cotton", "polyester", "rayon"],
  skirt: ["cotton", "polyester", "denim", "silk", "wool"],
  suit: ["wool", "polyester", "cotton"],
  coat: ["wool", "polyester", "leather"],
  gloves: ["leather", "wool", "cotton"],
  hat: ["cotton", "wool", "polyester"],
  tie: ["silk", "polyester"],
  shorts: ["cotton", "polyester", "denim"],
  swimwear: ["nylon", "polyester"],
  activewear: ["polyester", "nylon", "cotton"],
}

// Stain severity to water usage multiplier
const STAIN_SEVERITY_MULTIPLIER = {
  light: 0.7,
  medium: 1.0,
  heavy: 1.3,
}

// Energy usage per fabric type (kWh)
const ENERGY_USAGE_BY_FABRIC = {
  cotton: 0.28,
  silk: 0.18,
  wool: 0.22,
  polyester: 0.25,
  denim: 0.32,
  linen: 0.27,
  nylon: 0.25,
  rayon: 0.23,
  acrylic: 0.26,
  cashmere: 0.2,
  leather: 0.15, // Special care, not typically machine washed
}

// CO2 emissions per fabric type (kg)
const CO2_EMISSIONS_BY_FABRIC = {
  cotton: 0.14,
  silk: 0.09,
  wool: 0.11,
  polyester: 0.17,
  denim: 0.19,
  linen: 0.13,
  nylon: 0.16,
  rayon: 0.14,
  acrylic: 0.18,
  cashmere: 0.1,
  leather: 0.08, // Special care, not typically machine washed
}

// Fabric detection patterns - simplified visual patterns for detection
const FABRIC_DETECTION_PATTERNS = {
  cotton: {
    uniformity: "medium",
    texture: "low",
    shine: "low",
    pattern: "regular weave",
  },
  silk: {
    uniformity: "high",
    texture: "low",
    shine: "high",
    pattern: "smooth surface",
  },
  wool: {
    uniformity: "low",
    texture: "high",
    shine: "low",
    pattern: "fuzzy surface",
  },
  polyester: {
    uniformity: "high",
    texture: "medium",
    shine: "medium to high",
    pattern: "regular weave",
  },
  denim: {
    uniformity: "medium",
    texture: "high",
    shine: "low",
    pattern: "diagonal ribbing",
  },
  linen: {
    uniformity: "low",
    texture: "high",
    shine: "low",
    pattern: "irregular weave",
  },
  nylon: {
    uniformity: "high",
    texture: "low",
    shine: "medium to high",
    pattern: "smooth surface",
  },
  rayon: {
    uniformity: "medium",
    texture: "low",
    shine: "medium",
    pattern: "smooth surface",
  },
  acrylic: {
    uniformity: "medium",
    texture: "medium",
    shine: "medium",
    pattern: "fuzzy surface",
  },
  cashmere: {
    uniformity: "medium",
    texture: "medium",
    shine: "low",
    pattern: "soft fuzzy surface",
  },
  leather: {
    uniformity: "low",
    texture: "high",
    shine: "low to high",
    pattern: "grainy or smooth surface",
  },
}

// Enhanced camera detection options
const CAMERA_OPTIONS = {
  desktop: {
    facingMode: "user",
    width: { ideal: 1280 },
    height: { ideal: 720 },
  },
  mobile: {
    facingMode: { exact: "environment" },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
  fallback: {
    facingMode: "user",
    width: { ideal: 640 },
    height: { ideal: 480 },
  },
}

export default function GarmentAnalyzer() {
  // State variables
  const [activeTab, setActiveTab] = useState("upload") // Changed default to upload since camera might not work in all environments
  const [analyzing, setAnalyzing] = useState(false)
  const [analyzed, setAnalyzed] = useState(false)
  const [progress, setProgress] = useState(0)
  const [fabricType, setFabricType] = useState("cotton")
  const [stainType, setStainType] = useState("none")
  const [stainLevel, setStainLevel] = useState("medium")
  const [garmentWeight, setGarmentWeight] = useState(0.5) // in kg
  const [garmentColor, setGarmentColor] = useState("white")
  const [washingMode, setWashingMode] = useState("normal")
  const [temperature, setTemperature] = useState("warm")
  const [ecoMode, setEcoMode] = useState(true)
  const [userDescription, setUserDescription] = useState("")
  const [detectedStains, setDetectedStains] = useState<string[]>([])
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [recommendations, setRecommendations] = useState<any>(null)
  const [additionalNotes, setAdditionalNotes] = useState<string[]>([])
  const [customStainDescription, setCustomStainDescription] = useState("")
  const [customFabricDescription, setCustomFabricDescription] = useState("")
  const [customGarmentType, setCustomGarmentType] = useState("shirt")
  const [customGarmentAge, setCustomGarmentAge] = useState("new")
  const [customGarmentCondition, setCustomGarmentCondition] = useState("good")
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [isMobile, setIsMobile] = useState(false)
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false)
  const [detectedFabricTextures, setDetectedFabricTextures] = useState<string[]>([])
  const [confidenceLevel, setConfidenceLevel] = useState(0)
  const [environmentalImpact, setEnvironmentalImpact] = useState<any>(null)
  const [showTips, setShowTips] = useState(false)

  // Refs
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraStreamRef = useRef<MediaStream | null>(null)
  const analysisTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Detect if user is on mobile device
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent.toLowerCase(),
      )
      setIsMobile(isMobileDevice)
    }

    checkMobile()

    // Also check on resize in case of orientation change
    window.addEventListener("resize", checkMobile)

    return () => {
      window.removeEventListener("resize", checkMobile)
    }
  }, [])

  // Clean up resources when component unmounts
  useEffect(() => {
    return () => {
      stopCamera()

      if (analysisTimeoutRef.current) {
        clearTimeout(analysisTimeoutRef.current)
      }

      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }
    }
  }, [])

  // Start camera when tab changes to camera
  useEffect(() => {
    if (activeTab === "camera") {
      startCamera()
    } else {
      stopCamera()
    }
  }, [activeTab])

  // Start camera with enhanced error handling
  const startCamera = async () => {
    try {
      setCameraError(null)

      // Stop any existing stream
      stopCamera()

      // Try to get the camera stream with appropriate options
      const options = isMobile ? CAMERA_OPTIONS.mobile : CAMERA_OPTIONS.desktop

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: options,
          audio: false,
        })

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          cameraStreamRef.current = stream
        }
      } catch (err) {
        console.warn("Failed to access preferred camera, trying fallback options:", err)

        // Try fallback options
        const fallbackStream = await navigator.mediaDevices.getUserMedia({
          video: CAMERA_OPTIONS.fallback,
          audio: false,
        })

        if (videoRef.current) {
          videoRef.current.srcObject = fallbackStream
          cameraStreamRef.current = fallbackStream
        }
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      setCameraError("Could not access camera. Please check permissions or try uploading an image instead.")

      // Automatically switch to upload tab if camera fails
      setActiveTab("upload")
    }
  }

  // Stop camera with enhanced cleanup
  const stopCamera = useCallback(() => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop())
      cameraStreamRef.current = null
    }

    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach((track) => track.stop())
      videoRef.current.srcObject = null
    }
  }, [])

  // Capture image from camera with enhanced error handling
  const captureImage = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) {
      setCameraError("Camera not initialized properly. Please try again or use the upload option.")
      return
    }

    try {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext("2d")

      if (!context) {
        setCameraError("Could not initialize canvas context. Please try uploading an image instead.")
        return
      }

      // Set canvas dimensions to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      // Draw the video frame to the canvas
      context.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Get the image data URL
      const imageDataUrl = canvas.toDataURL("image/png")
      setImagePreview(imageDataUrl)

      // Analyze the captured image
      analyzeImage(imageDataUrl)
    } catch (error) {
      console.error("Error capturing image:", error)
      setCameraError("Failed to capture image. Please try again or use the upload option.")
    }
  }, [])

  // Handle file upload with enhanced validation
  const handleFileUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    if (!validTypes.includes(file.type)) {
      setCameraError("Invalid file type. Please upload a JPEG, PNG, or WebP image.")
      return
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setCameraError("File too large. Maximum size is 10MB.")
      return
    }

    // Clear any previous errors
    setCameraError(null)

    // Read the file
    const reader = new FileReader()
    reader.onload = (e) => {
      const imageDataUrl = e.target?.result as string
      setImagePreview(imageDataUrl)
      analyzeImage(imageDataUrl)
    }
    reader.onerror = () => {
      setCameraError("Error reading file. Please try again with a different image.")
    }
    reader.readAsDataURL(file)
  }, [])

  // Trigger file input click
  const triggerFileInput = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  // Analyze image with enhanced progress tracking
  const analyzeImage = useCallback((imageDataUrl: string) => {
    // Reset states
    setAnalyzing(true)
    setProgress(0)
    setAnalyzed(false)
    setCameraError(null)

    // Clear any existing timeouts/intervals
    if (analysisTimeoutRef.current) {
      clearTimeout(analysisTimeoutRef.current)
    }

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current)
    }

    // Simulate analysis progress
    progressIntervalRef.current = setInterval(() => {
      setProgress((prevProgress) => {
        // Slow down progress as it approaches 95%
        const increment = prevProgress < 50 ? 5 : prevProgress < 80 ? 3 : 1
        const newProgress = Math.min(prevProgress + increment, 95)
        return newProgress
      })
    }, 100)

    // Simulate analysis completion after a delay
    analysisTimeoutRef.current = setTimeout(() => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current)
      }

      // Perform the actual analysis
      detectStainsAndFabric(imageDataUrl)

      // Complete the progress
      setProgress(100)
      setAnalyzed(true)
      setAnalyzing(false)

      // Generate recommendations based on analysis
      generateRecommendations()
    }, 3000)
  }, [])

  // Enhanced stain and fabric detection
  const detectStainsAndFabric = useCallback((imageDataUrl: string) => {
    // Create an image element to analyze
    const img = new Image()
    img.crossOrigin = "anonymous"

    img.onload = () => {
      try {
        // Create a canvas to analyze the image
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d", { willReadFrequently: true })
        if (!ctx) return

        // Set canvas dimensions
        canvas.width = img.width
        canvas.height = img.height

        // Draw image to canvas
        ctx.drawImage(img, 0, 0)

        // Get image data for analysis
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = imageData.data

        // Color frequency counter
        const colorFrequency: Record<string, number> = {}

        // Sample pixels (every 20th pixel to improve performance)
        // More sophisticated sampling for better accuracy
        const sampleRate = Math.max(1, Math.floor(data.length / 4 / 10000)) * 4

        for (let i = 0; i < data.length; i += sampleRate) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]

          // Skip white/very light pixels and black/very dark pixels
          if ((r > 240 && g > 240 && b > 240) || (r < 15 && g < 15 && b < 15)) continue

          // Create RGB string
          const rgb = `rgb(${r}, ${g}, ${b})`
          colorFrequency[rgb] = (colorFrequency[rgb] || 0) + 1
        }

        // Find dominant colors (excluding white/black/gray)
        const sortedColors = Object.entries(colorFrequency)
          .filter(([rgb]) => {
            const [r, g, b] = rgb.match(/\d+/g)?.map(Number) || []
            // Filter out grayscale colors (where R, G, and B are very close)
            const maxDiff = Math.max(Math.abs(r - g), Math.abs(r - b), Math.abs(g - b))
            return maxDiff > 15 // Allow some tolerance
          })
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8) // Get top 8 colors for better analysis

        // Detect stains based on dominant colors
        const detectedStainTypes: string[] = []
        const stainConfidenceScores: Record<string, number> = {}

        sortedColors.forEach(([rgb, frequency]) => {
          // Find the closest color match in our map
          let closestStain = null
          let minDistance = Number.POSITIVE_INFINITY

          Object.entries(COLOR_TO_STAIN_MAP).forEach(([mapRgb, stainType]) => {
            const distance = calculateColorDistance(rgb, mapRgb)
            if (distance < minDistance) {
              minDistance = distance
              closestStain = stainType
            }
          })

          if (closestStain) {
            // Calculate confidence based on color match and frequency
            const normalizedFrequency = frequency / ((canvas.width * canvas.height) / sampleRate)
            const colorMatchConfidence = Math.max(0, 1 - minDistance / 300) // Normalize distance
            const confidenceScore = colorMatchConfidence * normalizedFrequency * 100

            // Update or add to confidence scores
            stainConfidenceScores[closestStain] = (stainConfidenceScores[closestStain] || 0) + confidenceScore

            // Add to detected stains if not already present
            if (!detectedStainTypes.includes(closestStain)) {
              detectedStainTypes.push(closestStain)
            }
          }
        })

        // Sort stains by confidence score
        const sortedStains = Object.entries(stainConfidenceScores)
          .sort((a, b) => b[1] - a[1])
          .map(([stainType]) => stainType)

        // Update detected stains
        if (sortedStains.length > 0) {
          setDetectedStains(sortedStains)
          setStainType(sortedStains[0]) // Set the highest confidence stain as active

          // Set confidence level based on highest score
          const highestConfidence = Math.min(95, Math.round(stainConfidenceScores[sortedStains[0]]))
          setConfidenceLevel(highestConfidence)
        } else {
          setDetectedStains([])
          setStainType("none")
          setConfidenceLevel(90) // High confidence that there's no stain
        }

        // Detect fabric type based on texture analysis
        detectFabricType(imageData)
      } catch (error) {
        console.error("Error analyzing image:", error)
        setCameraError("Error analyzing image. Please try again with a different image.")

        // Set defaults in case of error
        setDetectedStains([])
        setStainType("none")
        setFabricType("cotton") // Default to cotton
      }
    }

    img.onerror = () => {
      console.error("Error loading image for analysis")
      setCameraError("Error loading image for analysis. Please try again with a different image.")
    }

    img.src = imageDataUrl
  }, [])

  // Calculate color distance (Euclidean distance in RGB space)
  const calculateColorDistance = useCallback((rgb1: string, rgb2: string) => {
    const [r1, g1, b1] = rgb1.match(/\d+/g)?.map(Number) || [0, 0, 0]
    const [r2, g2, b2] = rgb2.match(/\d+/g)?.map(Number) || [0, 0, 0]

    return Math.sqrt(Math.pow(r1 - r2, 2) + Math.pow(g1 - g2, 2) + Math.pow(b1 - b2, 2))
  }, [])

  // Enhanced fabric type detection
  const detectFabricType = useCallback(
    (imageData: ImageData) => {
      try {
        // In a real app, this would use texture analysis and machine learning
        // For this demo, we'll use a more sophisticated approach based on the user's input

        // Detect textures from the image (simplified simulation)
        const detectedTextures: string[] = []

        // Simulate texture detection based on image variance
        const textureAnalysis = analyzeImageTexture(imageData)

        if (textureAnalysis.uniformity > 0.7) {
          detectedTextures.push("smooth")
          if (textureAnalysis.shine > 0.6) {
            detectedTextures.push("shiny")
          } else {
            detectedTextures.push("matte")
          }
        } else {
          detectedTextures.push("textured")
          if (textureAnalysis.roughness > 0.6) {
            detectedTextures.push("rough")
          }
          if (textureAnalysis.thickness > 0.7) {
            detectedTextures.push("thick")
          } else {
            detectedTextures.push("thin")
          }
        }

        // Store detected textures
        setDetectedFabricTextures(detectedTextures)

        // Determine most likely fabric types based on detected textures
        const fabricCandidates: Record<string, number> = {}

        detectedTextures.forEach((texture) => {
          const fabricsForTexture = TEXTURE_TO_FABRIC_TYPE[texture as keyof typeof TEXTURE_TO_FABRIC_TYPE] || []
          fabricsForTexture.forEach((fabric) => {
            fabricCandidates[fabric] = (fabricCandidates[fabric] || 0) + 1
          })
        })

        // If garment type is known, factor that in
        if (customGarmentType) {
          const fabricsForGarment =
            GARMENT_TO_FABRIC_TYPE[customGarmentType as keyof typeof GARMENT_TO_FABRIC_TYPE] || []
          fabricsForGarment.forEach((fabric) => {
            fabricCandidates[fabric] = (fabricCandidates[fabric] || 0) + 2 // Give more weight to garment type
          })
        }

        // Select the fabric with the highest score
        const sortedFabrics = Object.entries(fabricCandidates).sort((a, b) => b[1] - a[1])

        if (sortedFabrics.length > 0) {
          setFabricType(sortedFabrics[0][0])
        } else {
          // Default to cotton if no match
          setFabricType("cotton")
        }
      } catch (error) {
        console.error("Error detecting fabric type:", error)
        // Default to cotton in case of error
        setFabricType("cotton")
      }
    },
    [customGarmentType],
  )

  // Simulate texture analysis from image data
  const analyzeImageTexture = useCallback((imageData: ImageData) => {
    const data = imageData.data
    const width = imageData.width
    const height = imageData.height

    // Calculate image statistics for texture analysis
    let totalVariance = 0
    let totalBrightness = 0
    let edgeCount = 0

    // Sample pixels for performance
    const sampleRate = Math.max(1, Math.floor((width * height) / 10000))

    for (let y = 0; y < height; y += sampleRate) {
      for (let x = 0; x < width; x += sampleRate) {
        const idx = (y * width + x) * 4

        // Calculate local variance (texture)
        if (x < width - sampleRate && y < height - sampleRate) {
          const currentPixel = [data[idx], data[idx + 1], data[idx + 2]]
          const rightPixel = [data[idx + 4], data[idx + 5], data[idx + 6]]
          const bottomPixel = [data[idx + width * 4], data[idx + width * 4 + 1], data[idx + width * 4 + 2]]

          // Calculate differences
          const diffRight = Math.sqrt(
            Math.pow(currentPixel[0] - rightPixel[0], 2) +
              Math.pow(currentPixel[1] - rightPixel[1], 2) +
              Math.pow(currentPixel[2] - rightPixel[2], 2),
          )

          const diffBottom = Math.sqrt(
            Math.pow(currentPixel[0] - bottomPixel[0], 2) +
              Math.pow(currentPixel[1] - bottomPixel[1], 2) +
              Math.pow(currentPixel[2] - bottomPixel[2], 2),
          )

          totalVariance += (diffRight + diffBottom) / 2

          // Count edges (high variance areas)
          if (diffRight > 30 || diffBottom > 30) {
            edgeCount++
          }
        }

        // Calculate brightness
        const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3
        totalBrightness += brightness
      }
    }

    // Normalize values
    const pixelCount = Math.floor((width * height) / (sampleRate * sampleRate))
    const avgVariance = totalVariance / pixelCount
    const avgBrightness = totalBrightness / pixelCount
    const edgeDensity = edgeCount / pixelCount

    // Calculate texture metrics
    const uniformity = 1 - Math.min(1, avgVariance / 50)
    const shine = Math.min(1, avgBrightness / 200)
    const roughness = Math.min(1, edgeDensity * 100)
    const thickness = Math.random() * 0.5 + 0.3 // Simplified - would use more sophisticated analysis in real app

    return {
      uniformity,
      shine,
      roughness,
      thickness,
    }
  }, [])

  // Generate washing recommendations with enhanced accuracy
  const generateRecommendations = useCallback(() => {
    try {
      const fabric = FABRIC_TYPES[fabricType as keyof typeof FABRIC_TYPES]
      const stain = stainType !== "none" ? STAIN_TYPES[stainType as keyof typeof STAIN_TYPES] : null

      // Calculate water usage based on garment weight and fabric type
      // Use eco mode to reduce water usage
      const waterUsageLevel = ecoMode ? "low" : stainType !== "none" ? "high" : "medium"
      const baseWaterUsage = fabric.waterUsage[waterUsageLevel as keyof typeof fabric.waterUsage]

      // Apply stain severity multiplier
      const severityMultiplier = STAIN_SEVERITY_MULTIPLIER[stainLevel as keyof typeof STAIN_SEVERITY_MULTIPLIER]

      // Calculate final water usage with precision
      const waterUsage = Math.round(baseWaterUsage * garmentWeight * severityMultiplier * 10) / 10

      // Determine temperature based on stain type and fabric
      let recommendedTemp = temperature
      if (stain && stain.temperaturePreference) {
        recommendedTemp = stain.temperaturePreference
      }
      const tempValue = fabric.temperature[recommendedTemp as keyof typeof fabric.temperature]

      // Determine cycle time based on washing mode and stain
      let recommendedMode = washingMode
      if (stain && stain.cyclePreference) {
        recommendedMode = stain.cyclePreference
      }
      const cycleTime = fabric.cycleTime[recommendedMode as keyof typeof fabric.cycleTime]

      // Calculate detergent amount
      let detergentMultiplier = 1
      if (stain) {
        detergentMultiplier = stain.detergentMultiplier
      }
      const baseDetergentAmount = fabric.detergentAmount[stainLevel as keyof typeof fabric.detergentAmount]
      const detergentAmount = Math.round(baseDetergentAmount * detergentMultiplier * garmentWeight)

      // Calculate environmental impact
      const energyUsage = ENERGY_USAGE_BY_FABRIC[fabricType as keyof typeof ENERGY_USAGE_BY_FABRIC] * severityMultiplier
      const co2Emissions =
        CO2_EMISSIONS_BY_FABRIC[fabricType as keyof typeof CO2_EMISSIONS_BY_FABRIC] * severityMultiplier

      // Calculate water savings from eco mode
      const standardWaterUsage = fabric.waterUsage.medium * garmentWeight
      const waterSavings = ecoMode ? Math.round((standardWaterUsage - waterUsage) * 10) / 10 : 0

      // Set environmental impact data
      setEnvironmentalImpact({
        waterUsage,
        waterSavings,
        energyUsage: Math.round(energyUsage * 100) / 100,
        co2Emissions: Math.round(co2Emissions * 100) / 100,
        ecoFriendly: ecoMode,
        fabricImpact: fabric.environmentalImpact,
      })

      // Generate additional notes
      const notes: string[] = []

      // Add stain-specific treatment notes
      if (stain) {
        notes.push(`Stain treatment: ${stain.treatment}`)

        // Add specific treatment for the stain type if available
        if (stain.specificTreatments) {
          const specificTreatments = Object.values(stain.specificTreatments)
          if (specificTreatments.length > 0) {
            notes.push(`Specific treatment tip: ${specificTreatments[0]}`)
          }
        }
      }

      // Add fabric-specific care notes
      if (fabric.characteristics) {
        notes.push(`Fabric properties: ${fabric.characteristics.slice(0, 3).join(", ")}`)
      }

      // Add special care instructions for delicate fabrics
      if (fabricType === "silk" || fabricType === "wool" || fabricType === "cashmere") {
        notes.push("Handle with care: Use gentle cycle and mild detergent.")
      }

      if (fabricType === "leather") {
        notes.push("Warning: Leather should not be machine washed. Use specialized leather cleaner.")
      }

      // Add color-specific notes
      if (garmentColor === "dark" || garmentColor === "black") {
        notes.push("Use color-protecting detergent to prevent fading.")
      }

      if (garmentColor === "white") {
        notes.push("For whites, consider adding oxygen bleach for brightness.")
      }

      // Add eco mode notes
      if (ecoMode) {
        notes.push(`Eco mode: Using minimum water (saving ${waterSavings}L) and energy for environmental conservation.`)
      }

      // Add condition-specific notes
      if (customGarmentCondition === "worn") {
        notes.push("Garment shows signs of wear. Consider using fabric softener to restore texture.")
      }

      if (customGarmentAge === "old") {
        notes.push("For older garments, use gentle cycle to extend lifespan.")
      }

      // Set recommendations
      setRecommendations({
        waterUsage,
        temperature: tempValue,
        cycleTime,
        detergentAmount,
        fabricType: fabric.name,
        stainType: stain ? stain.name : "None",
        confidence: confidenceLevel,
      })

      // Set additional notes
      setAdditionalNotes(notes)
    } catch (error) {
      console.error("Error generating recommendations:", error)
      setCameraError("Error generating recommendations. Please try again.")

      // Set default recommendations in case of error
      setRecommendations({
        waterUsage: 5 * garmentWeight,
        temperature: 30,
        cycleTime: 30,
        detergentAmount: 25 * garmentWeight,
        fabricType: "Unknown",
        stainType: "Unknown",
        confidence: 70,
      })

      setAdditionalNotes(["Error analyzing garment. These are general recommendations."])
    }
  }, [
    fabricType,
    stainType,
    stainLevel,
    garmentWeight,
    garmentColor,
    washingMode,
    temperature,
    ecoMode,
    customGarmentCondition,
    customGarmentAge,
    confidenceLevel,
  ])

  // Reset analysis
  const resetAnalysis = useCallback(() => {
    setImagePreview(null)
    setAnalyzed(false)
    setAnalyzing(false)
    setProgress(0)
    setDetectedStains([])
    setRecommendations(null)
    setAdditionalNotes([])
    setCameraError(null)
    setDetectedFabricTextures([])
    setConfidenceLevel(0)
    setEnvironmentalImpact(null)

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }, [])

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Shirt className="h-6 w-6" />
            Smart Garment Analyzer
          </CardTitle>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" onClick={() => setShowTips(!showTips)}>
                  <Info className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Tips for best results</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <CardDescription>
          Advanced analysis for optimal washing recommendations and environmental impact
        </CardDescription>

        {showTips && (
          <Alert className="mt-4 bg-blue-50 dark:bg-blue-900/20">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Tips for accurate analysis</AlertTitle>
            <AlertDescription>
              <ul className="mt-2 space-y-1 text-sm">
                <li>• Take photos in good lighting with minimal shadows</li>
                <li>• Make sure stains are clearly visible in the image</li>
                <li>• Include the entire garment for better fabric detection</li>
                <li>• For best results, take photos before treating the stain</li>
                <li>• If camera doesn't work, use the upload option instead</li>
                <li>• Provide accurate garment details for better recommendations</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}
      </CardHeader>
      <CardContent>
        {cameraError && (
          <Alert variant="destructive" className="mb-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Camera Error</AlertTitle>
            <AlertDescription>{cameraError}</AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload">
              <Upload className="mr-2 h-4 w-4" />
              Upload Image
            </TabsTrigger>
            <TabsTrigger value="camera">
              <Camera className="mr-2 h-4 w-4" />
              Use Camera
            </TabsTrigger>
          </TabsList>
          <TabsContent value="upload" className="mt-4">
            <div className="flex flex-col items-center space-y-4">
              <div
                className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 w-full flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors"
                onClick={triggerFileInput}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview || "/placeholder.svg"}
                    alt="Uploaded"
                    className="max-w-full max-h-64 object-contain mb-4"
                  />
                ) : (
                  <>
                    <Upload className="h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
                      Click to upload or drag and drop
                      <br />
                      PNG, JPG or JPEG (max. 10MB)
                    </p>
                  </>
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/png, image/jpeg, image/jpg"
                className="hidden"
              />
              <Button onClick={triggerFileInput} disabled={analyzing || analyzed} className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Upload Image
              </Button>
            </div>
          </TabsContent>
          <TabsContent value="camera" className="mt-4">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden">
                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                {imagePreview && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Captured"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                )}
              </div>
              <canvas ref={canvasRef} className="hidden" />
              <Button onClick={captureImage} disabled={analyzing || analyzed} className="w-full">
                <Camera className="mr-2 h-4 w-4" />
                Capture and Analyze
              </Button>
              <p className="text-xs text-gray-500 text-center">
                Note: If camera doesn't work, try using a different browser or the upload option
              </p>
            </div>
          </TabsContent>
        </Tabs>

        {analyzing && (
          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Analyzing garment...</span>
              <span className="text-sm">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            <p className="text-xs text-gray-500 text-center animate-pulse">Detecting fabric type and stains...</p>
          </div>
        )}

        {analyzed && (
          <div className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Detected Properties</h3>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="fabric-type">Fabric Type</Label>
                    <Select value={fabricType} onValueChange={setFabricType}>
                      <SelectTrigger id="fabric-type">
                        <SelectValue placeholder="Select fabric type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(FABRIC_TYPES).map(([key, fabric]) => (
                          <SelectItem key={key} value={key}>
                            {fabric.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {detectedFabricTextures.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="text-xs text-gray-500">Detected textures:</span>
                        {detectedFabricTextures.map((texture) => (
                          <Badge key={texture} variant="outline" className="text-xs">
                            {texture}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="custom-fabric">Custom Fabric Details (Optional)</Label>
                    <Textarea
                      id="custom-fabric"
                      placeholder="Add any specific details about the fabric..."
                      value={customFabricDescription}
                      onChange={(e) => setCustomFabricDescription(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="stain-type">Stain Type</Label>
                    <Select value={stainType} onValueChange={setStainType}>
                      <SelectTrigger id="stain-type">
                        <SelectValue placeholder="Select stain type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Stain</SelectItem>
                        {Object.entries(STAIN_TYPES).map(([key, stain]) => (
                          <SelectItem key={key} value={key}>
                            {stain.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {detectedStains.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="text-xs text-gray-500">Detected:</span>
                        {detectedStains.map((stain) => (
                          <Badge key={stain} variant="outline" className="text-xs">
                            {STAIN_TYPES[stain as keyof typeof STAIN_TYPES]?.name || stain}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  {stainType !== "none" && (
                    <div>
                      <Label htmlFor="stain-level">Stain Level</Label>
                      <RadioGroup
                        id="stain-level"
                        value={stainLevel}
                        onValueChange={setStainLevel}
                        className="flex space-x-4"
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="light" id="light" />
                          <Label htmlFor="light">Light</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="medium" id="medium" />
                          <Label htmlFor="medium">Medium</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="heavy" id="heavy" />
                          <Label htmlFor="heavy">Heavy</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="custom-stain">Custom Stain Details (Optional)</Label>
                    <Textarea
                      id="custom-stain"
                      placeholder="Add any specific details about the stain..."
                      value={customStainDescription}
                      onChange={(e) => setCustomStainDescription(e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="garment-weight">Garment Weight (kg)</Label>
                    <div className="flex items-center space-x-4">
                      <Slider
                        id="garment-weight"
                        min={0.1}
                        max={3}
                        step={0.1}
                        value={[garmentWeight]}
                        onValueChange={(value) => setGarmentWeight(value[0])}
                        className="flex-1"
                      />
                      <span className="w-12 text-center">{garmentWeight} kg</span>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="garment-color">Garment Color</Label>
                    <Select value={garmentColor} onValueChange={setGarmentColor}>
                      <SelectTrigger id="garment-color">
                        <SelectValue placeholder="Select color" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="white">White</SelectItem>
                        <SelectItem value="light">Light</SelectItem>
                        <SelectItem value="colored">Colored</SelectItem>
                        <SelectItem value="dark">Dark</SelectItem>
                        <SelectItem value="black">Black</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-medium">Washing Preferences</h3>

                <div className="space-y-3">
                  <div>
                    <Label htmlFor="washing-mode">Washing Mode</Label>
                    <Select value={washingMode} onValueChange={setWashingMode}>
                      <SelectTrigger id="washing-mode">
                        <SelectValue placeholder="Select washing mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="quick">Quick</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="intensive">Intensive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="temperature">Temperature</Label>
                    <Select value={temperature} onValueChange={setTemperature}>
                      <SelectTrigger id="temperature">
                        <SelectValue placeholder="Select temperature" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cold">Cold</SelectItem>
                        <SelectItem value="warm">Warm</SelectItem>
                        <SelectItem value="hot">Hot</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch id="eco-mode" checked={ecoMode} onCheckedChange={setEcoMode} />
                    <Label htmlFor="eco-mode">Eco Mode (Reduce water & energy usage)</Label>
                  </div>

                  <div>
                    <Label htmlFor="garment-type">Garment Type</Label>
                    <Select value={customGarmentType} onValueChange={setCustomGarmentType}>
                      <SelectTrigger id="garment-type">
                        <SelectValue placeholder="Select garment type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="shirt">Shirt</SelectItem>
                        <SelectItem value="t-shirt">T-Shirt</SelectItem>
                        <SelectItem value="pants">Pants</SelectItem>
                        <SelectItem value="jeans">Jeans</SelectItem>
                        <SelectItem value="dress">Dress</SelectItem>
                        <SelectItem value="sweater">Sweater</SelectItem>
                        <SelectItem value="jacket">Jacket</SelectItem>
                        <SelectItem value="underwear">Underwear</SelectItem>
                        <SelectItem value="socks">Socks</SelectItem>
                        <SelectItem value="bedding">Bedding</SelectItem>
                        <SelectItem value="towel">Towel</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="garment-age">Garment Age</Label>
                    <Select value={customGarmentAge} onValueChange={setCustomGarmentAge}>
                      <SelectTrigger id="garment-age">
                        <SelectValue placeholder="Select garment age" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="recent">Recent {"<"} 1 year</SelectItem>
                        <SelectItem value="used">Used (1-3 years)</SelectItem>
                        <SelectItem value="old">Old {">"} 3 years</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="garment-condition">Garment Condition</Label>
                    <Select value={customGarmentCondition} onValueChange={setCustomGarmentCondition}>
                      <SelectTrigger id="garment-condition">
                        <SelectValue placeholder="Select garment condition" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excellent">Excellent</SelectItem>
                        <SelectItem value="good">Good</SelectItem>
                        <SelectItem value="fair">Fair</SelectItem>
                        <SelectItem value="worn">Worn</SelectItem>
                        <SelectItem value="damaged">Damaged</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="user-description">Additional Notes (Optional)</Label>
                    <Textarea
                      id="user-description"
                      placeholder="Add any specific details or concerns..."
                      value={userDescription}
                      onChange={(e) => setUserDescription(e.target.value)}
                    />
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowAdvancedOptions(!showAdvancedOptions)}
                    className="w-full"
                  >
                    {showAdvancedOptions ? "Hide" : "Show"} Advanced Options
                  </Button>
                </div>
              </div>
            </div>

            <Separator />

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Washing Recommendations</h3>

              {recommendations && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center">
                        <Droplet className="h-8 w-8 text-blue-500 mb-2" />
                        <h4 className="text-sm font-medium">Water Usage</h4>
                        <p className="text-2xl font-bold">{recommendations.waterUsage} L</p>
                        <p className="text-xs text-gray-500 mt-1">
                          For {garmentWeight} kg of {recommendations.fabricType}
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center">
                        <Thermometer className="h-8 w-8 text-red-500 mb-2" />
                        <h4 className="text-sm font-medium">Temperature</h4>
                        <p className="text-2xl font-bold">{recommendations.temperature}°C</p>
                        <p className="text-xs text-gray-500 mt-1">Optimal for {recommendations.stainType}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center">
                        <Clock className="h-8 w-8 text-amber-500 mb-2" />
                        <h4 className="text-sm font-medium">Cycle Time</h4>
                        <p className="text-2xl font-bold">{recommendations.cycleTime} min</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {washingMode.charAt(0).toUpperCase() + washingMode.slice(1)} wash
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="pt-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="h-8 w-8 flex items-center justify-center text-purple-500 mb-2">
                          <span className="text-lg font-bold">D</span>
                        </div>
                        <h4 className="text-sm font-medium">Detergent</h4>
                        <p className="text-2xl font-bold">{recommendations.detergentAmount} ml</p>
                        <p className="text-xs text-gray-500 mt-1">Recommended amount</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {environmentalImpact && (
                <div className="mt-4 bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                  <h4 className="text-sm font-medium mb-2 flex items-center">
                    <Zap className="h-4 w-4 mr-2 text-green-600" />
                    Environmental Impact
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <p className="text-xs text-gray-500">Water Usage</p>
                      <p className="font-medium">{environmentalImpact.waterUsage}L</p>
                      {environmentalImpact.waterSavings > 0 && (
                        <p className="text-xs text-green-600">Saving {environmentalImpact.waterSavings}L</p>
                      )}
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Energy</p>
                      <p className="font-medium">{environmentalImpact.energyUsage} kWh</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">CO₂</p>
                      <p className="font-medium">{environmentalImpact.co2Emissions} kg</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Eco-Friendly</p>
                      <p className="font-medium">{environmentalImpact.ecoFriendly ? "Yes" : "No"}</p>
                    </div>
                  </div>
                  {environmentalImpact.fabricImpact && (
                    <p className="text-xs mt-2 text-gray-600">
                      <span className="font-medium">Eco tip:</span>{" "}
                      {environmentalImpact.fabricImpact.ecoFriendlyAlternative}
                    </p>
                  )}
                </div>
              )}

              {additionalNotes.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium mb-2">Special Instructions:</h4>
                  <ScrollArea className="h-32 rounded-md border p-4">
                    <ul className="space-y-2">
                      {additionalNotes.map((note, index) => (
                        <li key={index} className="text-sm flex items-start">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5 shrink-0" />
                          <span>{note}</span>
                        </li>
                      ))}
                      {userDescription && (
                        <li className="text-sm flex items-start">
                          <Info className="h-4 w-4 text-blue-500 mr-2 mt-0.5 shrink-0" />
                          <span>User notes: {userDescription}</span>
                        </li>
                      )}
                    </ul>
                  </ScrollArea>
                </div>
              )}

              {recommendations && (
                <div className="flex items-center justify-between mt-4 bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                  <div className="flex items-center">
                    <Microscope className="h-5 w-5 text-purple-500 mr-2" />
                    <span className="text-sm">Analysis Confidence</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={recommendations.confidence} className="w-24 h-2" />
                    <span className="text-sm">{recommendations.confidence}%</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={resetAnalysis} disabled={!imagePreview}>
          <Trash2 className="mr-2 h-4 w-4" />
          Reset
        </Button>

        <Button onClick={generateRecommendations} disabled={!analyzed}>
          {analyzing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            "Update Recommendations"
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}

