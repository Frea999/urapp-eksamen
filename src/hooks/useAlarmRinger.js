import { useEffect, useRef, useState } from "react";
import { startRinging } from "../sound";
import useStoredState from "./useStoredState";
import { weekdayIndex } from "../utils";

export default function useAlarmRinger(alarms, setAlarms, userId) {
  const [ringing, setRinging] = useState(null);
  const alarmsRef = useRef(alarms);
  // Snoozede alarmer gemmes, så de kan ses, stoppes og overlever en genindlæsning
  const [snoozed, setSnoozed] = useStoredState(`ur-snoozed-${userId}`, []);
  const snoozedRef = useRef(snoozed);
  const fired = useRef({});
  const stopRing = useRef(null);

  useEffect(() => {
    alarmsRef.current = alarms;
  }, [alarms]);

  useEffect(() => {
    snoozedRef.current = snoozed;
  }, [snoozed]);

  useEffect(() => {
    function ring(alarm) {
      if (stopRing.current) stopRing.current();
      stopRing.current = startRinging(alarm.sound);
      setRinging(alarm);
    }

    const interval = setInterval(() => {
      const now = new Date();

      const due = snoozedRef.current.find((item) => item.until <= now.getTime());
      if (due) {
        snoozedRef.current = snoozedRef.current.filter((item) => item !== due);
        setSnoozed(snoozedRef.current);
        ring(due.alarm);
        return;
      }

      const minuteKey = `${now.toDateString()} ${now.getHours()}:${now.getMinutes()}`;
      for (const alarm of alarmsRef.current) {
        if (!alarm.on || alarm.hour !== now.getHours() || alarm.minute !== now.getMinutes()) continue;
        const days = alarm.days || [];
        if (days.length > 0 && !days.includes(weekdayIndex(now))) continue;
        if (fired.current[alarm.id] === minuteKey) continue;

        fired.current[alarm.id] = minuteKey;
        if (days.length === 0) {
          setAlarms((list) => list.map((a) => (a.id === alarm.id ? { ...a, on: false } : a)));
        }
        ring(alarm);
        break;
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      if (stopRing.current) stopRing.current();
    };
  }, [setAlarms, setSnoozed]);

  function stop() {
    if (stopRing.current) stopRing.current();
    stopRing.current = null;
    setRinging(null);
  }

  function snooze() {
    if (ringing) {
      const item = { alarm: ringing, until: Date.now() + ringing.snoozeTime * 60000 };
      setSnoozed((list) => [...list.filter((other) => other.alarm.id !== ringing.id), item]);
    }
    stop();
  }

  function cancelSnooze(alarmId) {
    setSnoozed((list) => list.filter((item) => item.alarm.id !== alarmId));
  }

  return { ringing, stop, snooze, snoozed, cancelSnooze };
}
