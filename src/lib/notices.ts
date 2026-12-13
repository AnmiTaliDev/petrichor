import { readFile } from "node:fs/promises";
import path from "node:path";

export interface SoftwareNotice {
  name: string;
  license: string;
  url: string;
  packageDir: string;
  licenseFile: string;
}

export interface FontNotice {
  name: string;
  copyright: string;
  sourceUrl: string;
}

export const SOFTWARE_NOTICES: SoftwareNotice[] = [
  {
    name: "Next.js",
    license: "MIT",
    url: "https://github.com/vercel/next.js",
    packageDir: "next",
    licenseFile: "license.md",
  },
  {
    name: "React",
    license: "MIT",
    url: "https://github.com/facebook/react",
    packageDir: "react",
    licenseFile: "LICENSE",
  },
  {
    name: "React DOM",
    license: "MIT",
    url: "https://github.com/facebook/react",
    packageDir: "react-dom",
    licenseFile: "LICENSE",
  },
  {
    name: "Motion",
    license: "MIT",
    url: "https://github.com/motiondivision/motion",
    packageDir: "motion",
    licenseFile: "LICENSE.md",
  },
  {
    name: "Tailwind CSS",
    license: "MIT",
    url: "https://github.com/tailwindlabs/tailwindcss",
    packageDir: "tailwindcss",
    licenseFile: "LICENSE",
  },
];

export const FONT_NOTICES: FontNotice[] = [
  {
    name: "Geist",
    copyright: "Copyright 2024 The Geist Project Authors",
    sourceUrl: "https://github.com/vercel/geist-font",
  },
  {
    name: "Instrument Serif",
    copyright: "Copyright 2022 The Instrument Serif Project Authors",
    sourceUrl: "https://github.com/Instrument/instrument-serif",
  },
];

export async function readLicenseText(notice: SoftwareNotice) {
  const file = path.join(process.cwd(), "node_modules", notice.packageDir, notice.licenseFile);
  return readFile(file, "utf8");
}
