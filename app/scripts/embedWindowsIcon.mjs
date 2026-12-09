import fs from "node:fs";
import path from "node:path";
import { Data, NtExecutable, NtExecutableResource, Resource } from "resedit";

export function embedWindowsIcon(exePath, icoPath) {
  const exe = NtExecutable.from(fs.readFileSync(exePath), { ignoreCert: true });
  const res = NtExecutableResource.from(exe);
  const iconFile = Data.IconFile.from(fs.readFileSync(icoPath));
  const icons = iconFile.icons.map((item) => item.data);
  const groups = Resource.IconGroupEntry.fromEntries(res.entries);
  if (groups.length === 0) {
    throw new Error(`No icon group in ${exePath}`);
  }
  for (const group of groups) {
    Resource.IconGroupEntry.replaceIconsForResource(res.entries, group.id, group.lang, icons);
  }
  res.outputResource(exe);
  fs.writeFileSync(exePath, Buffer.from(exe.generate()));
}

export async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;
  const exePath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const iconName = context.packager.platformSpecificBuildOptions.icon;
  if (!iconName) {
    throw new Error("win.icon is not set");
  }
  const icoPath = path.resolve(context.packager.projectDir, iconName);
  embedWindowsIcon(exePath, icoPath);
}
