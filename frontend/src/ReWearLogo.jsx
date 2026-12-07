
import React from "react";

const originalLogo =
  `${import.meta.env.BASE_URL}rewear-logo-transparent.png`;

const goldLogo =
  `${import.meta.env.BASE_URL}rewear-logo-gold.png`;


// PRELOAD BOTH LOGOS

if (typeof window !== "undefined") {

  const originalImage = new Image();
  originalImage.src = originalLogo;

  const goldImage = new Image();
  goldImage.src = goldLogo;

  originalImage.decode().catch(() => {});
  goldImage.decode().catch(() => {});

}


// REUSABLE REWEAR LOGO

function ReWearLogo({
  variant = "original",
  showWordmark = true,
  showTagline = false,
  className = ""
}) {

  const imageSource =
    variant === "gold"
      ? goldLogo
      : originalLogo;

  const viewBox = !showWordmark
    ? "340 45 870 600"
    : showTagline
      ? "150 40 1230 900"
      : "300 40 950 810";

  return (

    <svg
      className={`rewear-brand-symbol ${className}`}
      viewBox={viewBox}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="ReWear logo"
      style={{
        display: "block",
        width: "100%",
        height: "auto",
        overflow: "hidden"
      }}
    >

      <image
        href={imageSource}
        x="0"
        y="0"
        width="1536"
        height="1024"
      />

    </svg>

  );

}

export default ReWearLogo;
