
import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback
} from "react";


// ==========================================
// PAGE SURFACE
// ==========================================

function PageSurface({ pages, side }) {
  return (
    <div
      className={`flip-surface flip-surface-${side}`}
      aria-hidden="true"
      ref={(element) => {
        if (element) element.inert = true;
      }}
    >
      <div className="flip-surface-content">
        <div className="passport-book-spread">
          {pages}
        </div>
      </div>
    </div>
  );
}


// ==========================================
// MOBILE GRAB CORNER
// ==========================================

function PageCorner({ side }) {
  return (
    <div
      aria-hidden="true"
      data-page-corner={side}
      style={{
        position: "absolute",
        bottom: 0,
        [side]: 0,
        width: "44px",
        height: "44px",
        zIndex: 6,
        touchAction: "none",
        cursor: "grab",
        userSelect: "none",
        WebkitUserSelect: "none"
      }}
    >

      <span
        style={{
          position: "absolute",
          bottom: 0,
          [side]: 0,
          width: "18px",
          height: "18px",

          background:
            "linear-gradient(135deg, #fff9ee, #d8c6a8)",

          clipPath:
            side === "right"
              ? "polygon(100% 0, 100% 100%, 0 100%)"
              : "polygon(0 0, 100% 100%, 0 100%)",

          pointerEvents: "none"
        }}
      />

    </div>
  );
}


// ==========================================
// MAIN PAGE FLIPPING COMPONENT
// ==========================================

function PassportPageFlip({
  children,
  spreadIndex,
  totalSpreads,
  renderSpread,
  onTurn,
  isArabic = false,
  isOpening = false
}) {

  const [flip, setFlip] = useState(null);

  const gesture = useRef(null);
  const pendingTurn = useRef(null);


// ==========================================
// COMPLETE PAGE TURN
// ==========================================

  const finishTurn = useCallback(() => {

    const pending = pendingTurn.current;

    if (!pending) return;

    pendingTurn.current = null;

    setFlip(null);

    if (pending.commit) {

      onTurn(pending.direction, "drag");

    }

  }, [onTurn]);


  useEffect(() => {

    if (!flip?.settling) return;

    const timer = window.setTimeout(
      finishTurn,
      320
    );

    return () => {
      window.clearTimeout(timer);
    };

  }, [flip?.settling, finishTurn]);


// ==========================================
// GRAB PAGE — TOUCH AND MOUSE
// ==========================================

  const handlePointerDown = (event) => {

    if (
      isOpening ||
      flip ||
      gesture.current ||
      !event.isPrimary
    ) return;

    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) return;

    if (
      event.target.closest(
        "button, input, label, a, textarea, select"
      )
    ) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    const corner =
      event.target.closest("[data-page-corner]");

    const side = corner
      ? corner.dataset.pageCorner
      : event.clientX > rect.left + rect.width / 2
        ? "right"
        : "left";

    const direction =
      (side === "right") !== isArabic
        ? 1
        : -1;

    const targetSpread =
      spreadIndex + direction;

    if (
      targetSpread < 0 ||
      targetSpread >= totalSpreads
    ) return;

    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      width: rect.width / 2,
      side,
      direction,
      targetSpread,
      progress: 0,
      active: false,
      fromCorner: Boolean(corner)
    };

    // Capture immediately so the phone continues
    // delivering events throughout the drag.

    event.currentTarget.setPointerCapture(
      event.pointerId
    );

    if (event.pointerType === "mouse") {
      event.preventDefault();
    }

  };


// ==========================================
// FOLLOW FINGER MOVEMENT
// ==========================================

  const handlePointerMove = (event) => {

    const current = gesture.current;

    if (
      !current ||
      current.pointerId !== event.pointerId
    ) return;

    const dx =
      event.clientX - current.startX;

    const dy =
      event.clientY - current.startY;

    const distance =
      current.side === "right"
        ? -dx
        : dx;

    if (!current.active) {

      // Allow ordinary vertical scrolling when
      // the gesture did not start at a corner.

      if (
        !current.fromCorner &&
        Math.abs(dy) > 10 &&
        Math.abs(dy) > Math.abs(dx)
      ) {

        gesture.current = null;

        return;

      }

      if (Math.abs(dx) < 5) return;

      if (distance <= 0) return;

      current.active = true;

    }

    const progress = Math.max(
      0,
      Math.min(
        1,
        distance / current.width
      )
    );

    current.progress = progress;

    setFlip({
      side: current.side,
      direction: current.direction,
      targetSpread: current.targetSpread,
      progress,
      settling: false
    });

  };


// ==========================================
// FINISH OR RETURN THE PAGE
// ==========================================

  const settlePage = (current, commit) => {

    pendingTurn.current = {
      direction: current.direction,
      commit
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const destination = commit ? 1 : 0;

    if (
      reducedMotion ||
      Math.abs(
        current.progress - destination
      ) < 0.001
    ) {

      finishTurn();

      return;

    }

    setFlip({
      side: current.side,
      direction: current.direction,
      targetSpread: current.targetSpread,
      progress: destination,
      settling: true
    });

  };


// ==========================================
// RELEASE FINGER
// ==========================================

  const handlePointerUp = (event) => {

    const current = gesture.current;

    if (
      !current ||
      current.pointerId !== event.pointerId
    ) return;

    gesture.current = null;

    if (!current.active) return;

    const commit = current.progress >= 0.35;

    settlePage(current, commit);

  };


// ==========================================
// CANCEL INTERRUPTED GESTURE
// ==========================================

  const handlePointerCancel = (event) => {

    const current = gesture.current;

    if (
      !current ||
      current.pointerId !== event.pointerId
    ) return;

    gesture.current = null;

    if (!current.active) return;

    settlePage(current, false);

  };


// ==========================================
// PREPARE PAGE CONTENT
// ==========================================

  const targetIndex = flip?.targetSpread;

  const currentPages = useMemo(() => {

    if (targetIndex === undefined) {
      return null;
    }

    return renderSpread(spreadIndex);

  }, [
    renderSpread,
    spreadIndex,
    targetIndex
  ]);


  const targetPages = useMemo(() => {

    if (targetIndex === undefined) {
      return null;
    }

    return renderSpread(targetIndex);

  }, [renderSpread, targetIndex]);


  const oppositeSide =
    flip?.side === "right"
      ? "left"
      : "right";


  const angle = flip
    ? flip.progress * 180 *
      (flip.side === "right" ? -1 : 1)
    : 0;


  const canTurnLeft = isArabic
    ? spreadIndex < totalSpreads - 1
    : spreadIndex > 0;


  const canTurnRight = isArabic
    ? spreadIndex > 0
    : spreadIndex < totalSpreads - 1;


// ==========================================
// DISPLAY INTERACTIVE PASSPORT
// ==========================================

  return (

    <div
      className={
        `passport-flip-stage ${
          flip ? "is-flipping" : ""
        }`
      }

      style={{
        touchAction: "pan-y",
        userSelect: "none",
        WebkitUserSelect: "none"
      }}

      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onLostPointerCapture={handlePointerCancel}
    >

      {children}


      {/* GRABBABLE PAGE CORNERS */}

      {!isOpening && !flip && (

        <>

          {canTurnLeft && (
            <PageCorner side="left" />
          )}

          {canTurnRight && (
            <PageCorner side="right" />
          )}

        </>

      )}


      {/* INTERACTIVE MOVING PAPER */}

      {flip && (

        <div
          className="passport-flip-overlay"
          aria-hidden="true"
        >

          {/* PAGE UNDERNEATH */}

          <div
            className={
              `flip-under-page flip-${flip.side}`
            }
          >

            <PageSurface
              pages={targetPages}
              side={flip.side}
            />

          </div>


          {/* MOVING PAGE */}

          <div
            className={
              `flip-moving-sheet flip-${flip.side}`
            }

            style={{
              transform: `rotateY(${angle}deg)`,

              transition: flip.settling
                ? "transform 260ms ease-out"
                : "none"
            }}

            onTransitionEnd={(event) => {

              if (
                event.target === event.currentTarget &&
                event.propertyName === "transform"
              ) {

                finishTurn();

              }

            }}
          >

            <div className="flip-sheet-front">

              <PageSurface
                pages={currentPages}
                side={flip.side}
              />

            </div>


            <div className="flip-sheet-back">

              <PageSurface
                pages={targetPages}
                side={oppositeSide}
              />

            </div>

          </div>

        </div>

      )}

    </div>

  );

}

export default PassportPageFlip;
