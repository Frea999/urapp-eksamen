import { useState } from "react";
import Sheet from "../../../components/Sheet/Sheet";
import OptionList from "../../../components/OptionList/OptionList";
import NumberWheel from "../../../components/NumberWheel/NumberWheel";
import Toggle from "../../../components/Toggle/Toggle";
import styles from "./AlarmSheet.module.css";
import chevronIcon from "../../../assets/icons/chevron.svg";
import { dayLetters } from "../../../utils";
import SoundList from "../../../components/SoundList/SoundList";
import { defaultSound } from "../../../sound";
import MissionChallenge from "../../../components/MissionChallenge/MissionChallenge";
import { countLabel, defaultMission, difficulties, getMission, missionCounts, missionTypes } from "../../../missions";

export default function AlarmSheet({ title, alarm, onSave, onClose }) {
  const [hour, setHour] = useState(() => (alarm ? alarm.hour : new Date().getHours()));
  const [minute, setMinute] = useState(() => (alarm ? alarm.minute : new Date().getMinutes()));
  const [description, setDescription] = useState(alarm ? alarm.description : "Alarm");
  const [sound, setSound] = useState(alarm && alarm.sound !== "Ingen" ? alarm.sound : defaultSound);
  const [snooze, setSnooze] = useState(alarm ? alarm.snooze : true);
  const [snoozeTime, setSnoozeTime] = useState(alarm ? alarm.snoozeTime : 9);
  const [selectedDays, setSelectedDays] = useState(alarm && alarm.days ? alarm.days : []);
  const [mission, setMission] = useState(getMission(alarm));
  const [openList, setOpenList] = useState(null);

  function chooseMissionType(type) {
    if (type === "Ingen") setMission(null);
    else if (mission) setMission({ ...mission, type });
    else setMission(defaultMission(type));
  }

  function toggleDay(index) {
    if (selectedDays.includes(index)) {
      setSelectedDays(selectedDays.filter((d) => d !== index));
    } else {
      setSelectedDays([...selectedDays, index]);
    }
  }

  function save() {
    onSave({
      id: alarm ? alarm.id : Date.now(),
      hour,
      minute,
      on: true,
      description,
      sound,
      snooze,
      snoozeTime,
      days: selectedDays,
      mission,
    });
    onClose();
  }

  let repeatText = "Aldrig";
  if (selectedDays.length === 7) repeatText = "Hver dag";
  else if (selectedDays.length === 1) repeatText = "1 dag";
  else if (selectedDays.length > 1) repeatText = selectedDays.length + " dage";

  return (
    <>
      <Sheet title={title} onClose={onClose} onSave={save}>
        <div className={styles.picker}>
          <div className={styles.highlight}></div>
          <NumberWheel value={hour} max={23} onChange={setHour} loop />
          <NumberWheel value={minute} max={59} onChange={setMinute} loop />
        </div>

        <div className={styles.card}>
          <div className={styles.row}>
            <span>Gentag</span>
            <span className={styles.gray}>{repeatText}</span>
          </div>
          <div className={styles.days}>
            {dayLetters.map((day, index) => (
              <button
                key={index}
                className={selectedDays.includes(index) ? styles.dayOn : styles.day}
                onClick={() => toggleDay(index)}
              >
                {day}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.card}>
          <button className={styles.row} onClick={() => setOpenList("description")}>
            <span>Beskrivelse</span>
            <span className={styles.darkGray}>{description}</span>
          </button>
          <button className={styles.row} onClick={() => setOpenList("sound")}>
            <span>Lyd</span>
            <span className={styles.gray}>
              {sound} <img src={chevronIcon} alt="" />
            </span>
          </button>
          {mission ? (
            <div className={styles.row}>
              <span>Snooze</span>
              <span className={styles.gray}>Slået fra ved opgave</span>
            </div>
          ) : (
            <>
              <div className={styles.row}>
                <span>Snooze</span>
                <Toggle on={snooze} onClick={() => setSnooze(!snooze)} />
              </div>
              <button className={styles.row} onClick={() => setOpenList("snooze")}>
                <span>Varighed af snooze</span>
                <span className={styles.orange}>{snoozeTime} min.</span>
              </button>
            </>
          )}
        </div>
        <div className={styles.card}>
          <button className={styles.row} onClick={() => setOpenList("mission")}>
            <span>Opgave for at slukke</span>
            <span className={styles.gray}>
              {mission ? mission.type : "Ingen"} <img src={chevronIcon} alt="" />
            </span>
          </button>
          {mission && (
            <>
              <button className={styles.row} onClick={() => setOpenList("difficulty")}>
                <span>Sværhedsgrad</span>
                <span className={styles.orange}>{mission.difficulty}</span>
              </button>
              <button className={styles.row} onClick={() => setOpenList("count")}>
                <span>{countLabel(mission)}</span>
                <span className={styles.orange}>{mission.count}</span>
              </button>
              <button className={styles.row} onClick={() => setOpenList("preview")}>
                <span className={styles.orange}>Prøv opgaven</span>
              </button>
            </>
          )}
        </div>
      </Sheet>

      {openList === "mission" && (
        <OptionList
          title="Opgave for at slukke"
          options={missionTypes}
          selected={mission ? mission.type : "Ingen"}
          onSelect={chooseMissionType}
          onClose={() => setOpenList(null)}
        />
      )}

      {openList === "difficulty" && (
        <OptionList
          title="Sværhedsgrad"
          options={difficulties}
          selected={mission.difficulty}
          onSelect={(option) => setMission({ ...mission, difficulty: option })}
          onClose={() => setOpenList(null)}
        />
      )}

      {openList === "count" && (
        <OptionList
          title={countLabel(mission)}
          options={missionCounts.map(String)}
          selected={String(mission.count)}
          onSelect={(option) => setMission({ ...mission, count: Number(option) })}
          onClose={() => setOpenList(null)}
        />
      )}

      {openList === "preview" && (
        <Sheet title="Prøv opgaven" onClose={() => setOpenList(null)}>
          {(close) => (
            <div className={styles.preview}>
              <MissionChallenge mission={mission} onDone={close} />
            </div>
          )}
        </Sheet>
      )}

      {openList === "description" && (
        <OptionList
          title="Alarmbeskrivelse"
          options={["Alarm", "Arbejde", "Træning", "Påmindelse"]}
          selected={description}
          customPlaceholder="Skriv din egen"
          onSelect={setDescription}
          onClose={() => setOpenList(null)}
        />
      )}

      {openList === "sound" && (
        <SoundList selected={sound} onSelect={setSound} onClose={() => setOpenList(null)} />
      )}

      {openList === "snooze" && (
        <OptionList
          title="Varighed af snooze"
          options={["1 min.", "3 min.", "5 min.", "9 min.", "10 min.", "15 min."]}
          selected={snoozeTime + " min."}
          onSelect={(option) => setSnoozeTime(parseInt(option))}
          onClose={() => setOpenList(null)}
        />
      )}
    </>
  );
}
