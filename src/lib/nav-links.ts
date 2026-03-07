
import { BrainCircuit, Bug, Calendar, FileCheck, Home, Sprout, Stethoscope, Bell, AreaChart, Download, Newspaper, LucideIcon, Map } from "lucide-react";

export type navLink = {
  name: string;
  href: string;
  icon: LucideIcon;
  tooltip: string;
};

export const navLinks: navLink[] = [
  { name: "Home", href: "/home", icon: Home, tooltip: "Home" },
  { name: "Soil Research", href: "/soil-research", icon: Sprout, tooltip: "Soil Research" },
  { name: "Analysis", href: "/analysis", icon: AreaChart, tooltip: "Analysis" },
  { name: "Simulator", href: "/simulator", icon: BrainCircuit, tooltip: "Simulator" },
  { name: "Timeline", href: "/timeline", icon: Calendar, tooltip: "Timeline" },
  { name: "Pest & Disease", href: "/pests", icon: Bug, tooltip: "Pest & Disease" },
  { name: "Farm Reports", href: "/report", icon: Newspaper, tooltip: "Farm Reports" },
  { name: "Alerts", href: "/alerts", icon: Bell, tooltip: "Alerts" },
  { name: "Farm Doctor", href: "/farm-doctor", icon: Stethoscope, tooltip: "Farm Doctor" },
  { name: "Download Reports", href: "/download", icon: Download, tooltip: "Download Reports" },
];
