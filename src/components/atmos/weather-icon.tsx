import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";

export function WeatherIcon({
  weatherId,
  icon,
  className = "size-6",
}: {
  weatherId?: number;
  icon?: string;
  className?: string;
}) {
  if (icon?.endsWith("n") && weatherId === 800)
    return <Moon className={className} aria-hidden="true" />;
  if (weatherId !== undefined) {
    if (weatherId >= 200 && weatherId < 300)
      return <CloudLightning className={className} aria-hidden="true" />;
    if (weatherId >= 500 && weatherId < 600)
      return <CloudRain className={className} aria-hidden="true" />;
    if (weatherId >= 600 && weatherId < 700)
      return <CloudSnow className={className} aria-hidden="true" />;
    if (weatherId >= 700 && weatherId < 800)
      return <CloudFog className={className} aria-hidden="true" />;
    if (weatherId === 800) return <Sun className={className} aria-hidden="true" />;
    if (weatherId === 801 || weatherId === 802)
      return <CloudSun className={className} aria-hidden="true" />;
  }
  if (icon === "01d") return <Sun className={className} aria-hidden="true" />;
  if (icon === "01n") return <Moon className={className} aria-hidden="true" />;
  if (icon === "02d" || icon === "02n" || icon === "03d" || icon === "03n")
    return <CloudSun className={className} aria-hidden="true" />;
  return <Cloud className={className} aria-hidden="true" />;
}
