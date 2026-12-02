import { useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import styles from "./Toggle.module.css";

const TRAVEL = 22;
const Thumb = motion.span;
const Fill = motion.span;

function slideTransition(reduce) {
  return reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 32 };
}

export default function Toggle({ on, onClick }) {
  const x = useMotionValue(on ? TRAVEL : 0);
  const fillOpacity = useTransform(x, [0, TRAVEL], [0, 1]);
  const reduce = useReducedMotion();
  const dragged = useRef(false);

  useEffect(() => {
    const controls = animate(x, on ? TRAVEL : 0, slideTransition(reduce));
    return () => controls.stop();
  }, [on, x, reduce]);

  function handleDragEnd() {
    const wantsOn = x.get() > TRAVEL / 2;
    if (wantsOn !== on) onClick();
    else animate(x, on ? TRAVEL : 0, slideTransition(reduce));
    // klikket efter et træk må ikke skifte tilstanden en gang til
    dragged.current = true;
    setTimeout(() => {
      dragged.current = false;
    }, 0);
  }

  function handleClick() {
    if (!dragged.current) onClick();
  }

  return (
    <button className={styles.toggle} onClick={handleClick} role="switch" aria-checked={on}>
      <Fill className={styles.fill} style={{ opacity: fillOpacity }} />
      <Thumb
        className={styles.thumb}
        style={{ x }}
        drag="x"
        dragConstraints={{ left: 0, right: TRAVEL }}
        dragElastic={0}
        dragMomentum={false}
        onDragEnd={handleDragEnd}
      />
    </button>
  );
}
