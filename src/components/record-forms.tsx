"use client";

import { useActionState, useState } from "react";
import { saveAppointment, saveCheckIn, saveCondition } from "@/server/record-actions";
import { ENERGY } from "@/lib/energy";
import { clockOf, isoDate } from "@/lib/dates";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

type Person = { id: string; name: string; email: string };
type Named = { id: string; name: string; userId: string };

function OwnerField({
  people,
  canAssign,
  ownerId,
  onChange,
}: {
  people: Person[];
  canAssign: boolean;
  ownerId: string;
  onChange: (id: string) => void;
}) {
  if (!canAssign) return <input type="hidden" name="userId" value={ownerId} />;
  return (
    <label>
      Person
      <select name="userId" value={ownerId} onChange={(event) => onChange(event.target.value)}>
        {people.map((person) => (
          <option key={person.id} value={person.id}>
            {person.name} · {person.email}
          </option>
        ))}
      </select>
    </label>
  );
}

export function ConditionForm({
  condition,
  people,
  canAssign,
  defaultOwnerId,
}: {
  condition?: { id: string; name: string; note: string; status: string; startedOn: Date | null; userId: string };
  people: Person[];
  canAssign: boolean;
  defaultOwnerId: string;
}) {
  const [state, action, pending] = useActionState(saveCondition, initial);
  const [ownerId, setOwnerId] = useState(condition?.userId || defaultOwnerId);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {condition ? <input type="hidden" name="id" value={condition.id} /> : null}
      <OwnerField people={people} canAssign={canAssign} ownerId={ownerId} onChange={setOwnerId} />
      <label>
        Condition name
        <input name="name" required minLength={2} maxLength={80} defaultValue={condition?.name || ""} />
      </label>
      <div className="inline-fields">
        <label>
          Started
          <input name="startedOn" type="date" defaultValue={condition?.startedOn ? isoDate(condition.startedOn) : ""} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={condition?.status || "tracking"}>
            <option value="tracking">Tracking</option>
            <option value="paused">Paused</option>
          </select>
        </label>
      </div>
      <label>
        Note in your own words
        <textarea name="note" maxLength={800} defaultValue={condition?.note || ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save condition"}
      </button>
    </form>
  );
}

export function CheckInForm({
  checkIn,
  people,
  conditions,
  canAssign,
  defaultOwnerId,
}: {
  checkIn?: { id: string; day: Date; energy: number; note: string; conditionId: string | null; userId: string };
  people: Person[];
  conditions: Named[];
  canAssign: boolean;
  defaultOwnerId: string;
}) {
  const [state, action, pending] = useActionState(saveCheckIn, initial);
  const [ownerId, setOwnerId] = useState(checkIn?.userId || defaultOwnerId);
  const visible = conditions.filter((item) => item.userId === ownerId);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {checkIn ? <input type="hidden" name="id" value={checkIn.id} /> : null}
      <OwnerField people={people} canAssign={canAssign} ownerId={ownerId} onChange={setOwnerId} />
      <label>
        Day
        <input name="day" type="date" required defaultValue={isoDate(checkIn?.day || new Date())} />
      </label>
      <fieldset className="energy-choices">
        <legend>Energy, 1 to 5</legend>
        {ENERGY.map((item) => (
          <label key={item.value}>
            <input type="radio" name="energy" value={item.value} defaultChecked={(checkIn?.energy || 3) === item.value} required />
            <span>
              <strong>
                {item.value} · {item.label}
              </strong>
              <br />
              <span className="muted">{item.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <label>
        Condition
        <select key={ownerId} name="conditionId" defaultValue={checkIn?.conditionId || ""}>
          <option value="">No condition attached</option>
          {visible.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Note
        <textarea name="note" maxLength={800} defaultValue={checkIn?.note || ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save check-in"}
      </button>
    </form>
  );
}

export function AppointmentForm({
  appointment,
  people,
  conditions,
  canAssign,
  defaultOwnerId,
}: {
  appointment?: {
    id: string;
    title: string;
    startsAt: Date;
    place: string;
    note: string;
    status: string;
    conditionId: string | null;
    userId: string;
  };
  people: Person[];
  conditions: Named[];
  canAssign: boolean;
  defaultOwnerId: string;
}) {
  const [state, action, pending] = useActionState(saveAppointment, initial);
  const [ownerId, setOwnerId] = useState(appointment?.userId || defaultOwnerId);
  const visible = conditions.filter((item) => item.userId === ownerId);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {appointment ? <input type="hidden" name="id" value={appointment.id} /> : null}
      <OwnerField people={people} canAssign={canAssign} ownerId={ownerId} onChange={setOwnerId} />
      <label>
        Title
        <input name="title" required minLength={2} maxLength={120} defaultValue={appointment?.title || ""} />
      </label>
      <div className="inline-fields">
        <label>
          Date
          <input name="day" type="date" required defaultValue={isoDate(appointment?.startsAt || new Date())} />
        </label>
        <label>
          Time
          <input name="time" type="time" required defaultValue={appointment ? clockOf(appointment.startsAt) : "09:30"} />
        </label>
      </div>
      <div className="inline-fields">
        <label>
          Place
          <input name="place" maxLength={160} defaultValue={appointment?.place || ""} />
        </label>
        <label>
          Status
          <select name="status" defaultValue={appointment?.status || "planned"}>
            <option value="planned">Planned</option>
            <option value="kept">Kept</option>
            <option value="missed">Missed</option>
          </select>
        </label>
      </div>
      <label>
        Condition
        <select key={ownerId} name="conditionId" defaultValue={appointment?.conditionId || ""}>
          <option value="">No condition attached</option>
          {visible.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Note to bring with you
        <textarea name="note" maxLength={800} defaultValue={appointment?.note || ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save appointment"}
      </button>
    </form>
  );
}
