export type ModPlatform = "mac" | "other";

export function modPlatform(platform: string): ModPlatform {
  return /mac/i.test(platform) ? "mac" : "other";
}

export function modName(platform: ModPlatform): "Cmd" | "Ctrl" {
  return platform === "mac" ? "Cmd" : "Ctrl";
}

export function shortcutLabel(chord: string, platform: ModPlatform): string {
  return chord.replaceAll("Mod", modName(platform));
}

export function currentModPlatform(): ModPlatform {
  const platform = typeof navigator === "undefined" ? "" : navigator.platform;
  return modPlatform(platform);
}
