import type { Metadata } from "next";
import Link from "next/link";
import { LINK, PageSection, StaticPage } from "@/components/StaticPage";

export const metadata: Metadata = {
  title: "About · Petrichor",
};

export default function AboutPage() {
  return (
    <StaticPage
      title="About"
      lead="Petrichor is a weather app with a live sky. The background is drawn in real time and follows the weather and the time of day at the selected place."
    >
      <PageSection title="How it works">
        <p>
          The forecast comes from the public Open-Meteo API and is requested directly by your browser. The sky is a
          WebGL shader. Its clouds, rain, snow, fog and lightning follow the current weather code, and the position
          of the sun and the moon follows sunrise and sunset at the selected city.
        </p>
        <p>
          The sky simulator in the header lets you preview any time of day and weather without waiting for it.
        </p>
      </PageSection>

      <PageSection title="Unofficial client">
        <p>
          Petrichor is an unofficial custom client for{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className={LINK}>
            Open-Meteo.com
          </a>
          . It is not affiliated with, sponsored by or endorsed by Open-Meteo.
        </p>
      </PageSection>

      <PageSection title="Forecast accuracy">
        <p>
          Forecasts are model output and can differ from the actual weather. The information is provided for general
          use only. Do not rely on it for decisions that affect safety, health, travel or property.
        </p>
      </PageSection>

      <PageSection title="Data license">
        <p>
          Weather and geocoding data are provided by Open-Meteo.com under the{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noreferrer"
            className={LINK}
          >
            Creative Commons Attribution 4.0 license
          </a>
          . See the{" "}
          <a href="https://open-meteo.com/en/license" target="_blank" rel="noreferrer" className={LINK}>
            Open-Meteo license page
          </a>{" "}
          for the terms of use. Licenses of the other components are listed in the{" "}
          <Link href="/notice" className={LINK}>
            notice
          </Link>
          .
        </p>
      </PageSection>

      <PageSection title="Privacy">
        <p>There are no accounts, analytics or tracking.</p>
        <p>
          The selected city is stored in a cookie named petrichor_city for one year. The cookie is sent to this site so
          the page can open with your city. Unit settings are stored in your browser local storage and never leave the
          device.
        </p>
        <p>
          The coordinates of the selected city and the text you type into the search field are sent to Open-Meteo to
          get the forecast and search results. The location of your device is read by the browser only after you press
          the location button, and it is used for one forecast request.
        </p>
      </PageSection>
    </StaticPage>
  );
}
