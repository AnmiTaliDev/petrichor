import type { Metadata } from "next";
import { LINK, PageSection, StaticPage } from "@/components/StaticPage";
import { FONT_NOTICES, readLicenseText, SOFTWARE_NOTICES } from "@/lib/notices";

export const metadata: Metadata = {
  title: "Notice · Petrichor",
};

export default async function NoticePage() {
  const software = await Promise.all(
    SOFTWARE_NOTICES.map(async (notice) => ({ notice, text: await readLicenseText(notice) })),
  );

  return (
    <StaticPage title="Notice" lead="Licenses of the data, fonts and software used by Petrichor.">
      <PageSection title="Data">
        <p>
          Weather and geocoding data by{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className={LINK}>
            Open-Meteo.com
          </a>
          , licensed under{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer"
            className={LINK}
          >
            CC BY 4.0
          </a>
          .
        </p>
      </PageSection>

      <PageSection title="Fonts">
        <p>
          Both fonts are licensed under the{" "}
          <a href="https://openfontlicense.org/" target="_blank" rel="noreferrer" className={LINK}>
            SIL Open Font License, Version 1.1
          </a>
          .
        </p>
        <ul className="flex flex-col gap-1">
          {FONT_NOTICES.map((font) => (
            <li key={font.name}>
              {font.name}. {font.copyright} (
              <a href={font.sourceUrl} target="_blank" rel="noreferrer" className={LINK}>
                source
              </a>
              )
            </li>
          ))}
        </ul>
      </PageSection>

      <PageSection title="Software">
        <ul className="flex flex-col gap-4">
          {software.map(({ notice, text }) => (
            <li key={notice.packageDir}>
              <details>
                <summary className="cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/60">
                  {notice.name} · {notice.license}
                </summary>
                <a href={notice.url} target="_blank" rel="noreferrer" className={`${LINK} mt-3 inline-block text-sm`}>
                  {notice.url}
                </a>
                <pre className="mt-3 whitespace-pre-wrap text-xs leading-relaxed text-white/65">{text}</pre>
              </details>
            </li>
          ))}
        </ul>
      </PageSection>
    </StaticPage>
  );
}
