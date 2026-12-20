import React from "react";

function NavIcon({ name }) {
  const paths = {
    home: (
      <>
        <path d="M3 10 12 3 21 10" />
        <path d="M5 9v12h14V9M9 21v-8h6v8" />
      </>
    ),

    explore: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" />
      </>
    ),
    wishlist: (
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z" />
    ),

    swap: (
      <>
        <path d="M3 7h17m-5-5 5 5-5 5" />
        <path d="M21 17H4m5-5-5 5 5 5" />
      </>
    ),

    passport: (
      <>
        <rect x="5" y="2" width="14" height="20" rx="2" />
        <circle cx="12" cy="10" r="4" />
        <path d="M8 10h8M12 6v8M9 18h6" />
      </>
    ),

    profile: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),

    menu: (
      <path d="M3 6h18M3 12h18M3 18h18" />
    ),

    close: (
      <path d="m5 5 14 14M19 5 5 19" />
    ),

    arrow: (
      <path d="M3 12h18m-7-7 7 7-7 7" />
    ),

    wardrobe: (
      <>
        <path d="M10 6a2 2 0 1 1 2 2v3" />
        <path d="m12 11 9 6a2 2 0 0 1-1 4H4a2 2 0 0 1-1-4Z" />
      </>
    ),

    star: (
      <path d="m12 2 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z" />
    )
  };

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export default NavIcon;
