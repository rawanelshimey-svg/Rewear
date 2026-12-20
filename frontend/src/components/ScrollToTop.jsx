import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {

    if (hash === "#rewear-experience") {

      const section = document.getElementById(
        "rewear-experience"
      );

      if (section) {
        section.scrollIntoView({
          behavior: "instant",
          block: "start"
        });

        return;
      }

    }

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });

  }, [pathname, hash]);

  return null;
}

export default ScrollToTop;
