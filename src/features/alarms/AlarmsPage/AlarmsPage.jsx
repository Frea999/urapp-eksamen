import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Toggle from "../../../components/Toggle/Toggle";
import AlarmSheet from "../AlarmSheet/AlarmSheet";
import styles from "./AlarmsPage.module.css";
import plusIcon from "../../../assets/icons/plus.svg";
import checkIcon from "../../../assets/icons/check.svg";
import chevronIcon from "../../../assets/icons/chevron.svg";
import { pad, repeatLabel } from "../../../utils";

const MotionDiv = motion.div;

function minutesLeft(until, now) {
  return Math.max(1, Math.ceil((until - now) / 60000));
}

export default function AlarmsPage({ alarms, setAlarms, snoozed = [], cancelSnooze }) {
  const [editMode, setEditMode] = useState(false);
  const [showNewAlarm, setShowNewAlarm] = useState(false);
  const [alarmToEdit, setAlarmToEdit] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  // Opdaterer nedtællingen til snooze hvert sekund
  useEffect(() => {
    if (snoozed.length === 0) return;
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [snoozed.length]);

  function toggleAlarm(id) {
    const alarm = alarms.find((a) => a.id === id);
    if (alarm && alarm.on) cancelSnooze(id);
    setAlarms(alarms.map((a) => (a.id === id ? { ...a, on: !a.on } : a)));
  }

  function deleteAlarm(id) {
    cancelSnooze(id);
    setAlarms(alarms.filter((alarm) => alarm.id !== id));
  }

  function saveAlarm(newAlarm) {
    let newList;
    if (alarms.some((alarm) => alarm.id === newAlarm.id)) {
      newList = alarms.map((alarm) => (alarm.id === newAlarm.id ? newAlarm : alarm));
    } else {
      newList = [...alarms, newAlarm];
    }
    newList.sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
    setAlarms(newList);
  }

  return (
    <main>
      <div className="top-buttons">
        {editMode ? (
          <button className="circle-button orange-button" onClick={() => setEditMode(false)}>
            <img src={checkIcon} alt="Færdig" />
          </button>
        ) : (
          <button className="pill-button" onClick={() => setEditMode(true)}>
            Rediger
          </button>
        )}
        <button className="circle-button" onClick={() => setShowNewAlarm(true)}>
          <img src={plusIcon} alt="Tilføj alarm" />
        </button>
      </div>

      <h1 className="page-title">Alarmer</h1>

      {snoozed.length > 0 && (
        <div className={styles.snoozeList}>
          {snoozed.map((item) => {
            const at = new Date(item.until);
            return (
              <div key={item.alarm.id} className={styles.snooze}>
                <div className={styles.snoozeText}>
                  <span className={styles.snoozeTitle}>
                    Snooze · ringer igen kl. {pad(at.getHours())}.{pad(at.getMinutes())}
                  </span>
                  <span className={styles.description}>
                    om {minutesLeft(item.until, now)} min.
                    {item.alarm.description && " · " + item.alarm.description}
                  </span>
                </div>
                <button className={`pill-button ${styles.snoozeStop}`} onClick={() => cancelSnooze(item.alarm.id)}>
                  Stop
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className={styles.list}>
        <AnimatePresence initial={false}>
          {alarms.map((alarm) => (
            <MotionDiv
              key={alarm.id}
              layout="position"
              className={editMode ? styles.rowSmall : styles.row}
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -60, height: 0, paddingBottom: 0, borderBottomWidth: 0 }}
              transition={{ duration: 0.25 }}
            >
              {editMode && (
                <button className={styles.deleteButton} onClick={() => deleteAlarm(alarm.id)} aria-label="Slet alarm">
                  –
                </button>
              )}

              <button className={styles.time} onClick={() => setAlarmToEdit(alarm)}>
                <span className={alarm.on ? styles.clockOn : styles.clock}>
                  {pad(alarm.hour)}.{pad(alarm.minute)}
                </span>
                <span className={styles.description}>
                  {alarm.description}
                  {alarm.days && alarm.days.length > 0 && ", " + repeatLabel(alarm.days)}
                </span>
              </button>

              {editMode ? (
                <img src={chevronIcon} alt="" />
              ) : (
                <Toggle on={alarm.on} onClick={() => toggleAlarm(alarm.id)} />
              )}
            </MotionDiv>
          ))}
        </AnimatePresence>
      </div>

      {showNewAlarm && (
        <AlarmSheet title="Tilføj alarm" onSave={saveAlarm} onClose={() => setShowNewAlarm(false)} />
      )}

      {alarmToEdit && (
        <AlarmSheet
          title="Søvn | Vågn op"
          alarm={alarmToEdit}
          onSave={saveAlarm}
          onClose={() => setAlarmToEdit(null)}
        />
      )}
    </main>
  );
}
