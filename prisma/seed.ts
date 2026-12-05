import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/db";
import { addDays, atTime, parseDay, startOfDay } from "../src/lib/dates";
import { processDueJobs, streakPayload } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";

function article(blocks: string[]) {
  return blocks.join("\n\n");
}

async function main() {
  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.checkIn.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.condition.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full control of this Steady Day install, including role permissions, account deletion, the streak flag, and every log.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Studio desk. Edit logs, run STREAK_COUNT, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal day log. Name your own conditions, check in, and keep your own appointment dates.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@steadyday.test",
      passwordHash: adminHash,
      name: "Helen Marsh",
      phone: "01225 000 210",
      city: "Bath",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@steadyday.test",
      passwordHash: staffHash,
      name: "Samir Qureshi",
      phone: "01225 000 214",
      city: "Bath",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@steadyday.test",
      passwordHash: userHash,
      name: "Nora Hale",
      phone: "01225 000 228",
      city: "Bath",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Steady Day" },
      { key: "supportEmail", value: "hello@steadyday.test" },
      { key: "studioLine", value: "A quiet log for the condition name you type." },
      { key: "streakEnabled", value: "true" },
    ],
  });

  const asthma = await prisma.condition.create({
    data: {
      userId: member.id,
      name: "Asthma I have had since school",
      startedOn: parseDay("2014-04-12"),
      status: "tracking",
      note: "I use this name so the log stays attached to one condition. Steady Day does not suggest inhalers or doses.",
    },
  });
  await prisma.condition.create({
    data: {
      userId: member.id,
      name: "Migraine days",
      startedOn: parseDay("2019-09-03"),
      status: "paused",
      note: "Paused while I only track the asthma name. The old label stays here so I do not retype it later.",
    },
  });
  const hay = await prisma.condition.create({
    data: {
      userId: staff.id,
      name: "Hay fever season",
      startedOn: parseDay("2016-05-01"),
      status: "tracking",
      note: "A name Samir typed for his own log. It is not a care plan.",
    },
  });

  const today = startOfDay(new Date());
  const memberDays = [
    { offset: -8, energy: 3, note: "An earlier note, before this run of days." },
    { offset: -4, energy: 3, note: "Walked to the post box. Energy even." },
    { offset: -3, energy: 4, note: "Woke clear. Short note only." },
    { offset: -2, energy: 2, note: "Afternoon felt thin. Stayed with the routine I already follow." },
    { offset: -1, energy: 4, note: "Quiet morning. Nothing new to file." },
    { offset: 0, energy: 3, note: "Checked in after breakfast. The clinic date is still next week." },
  ];
  for (const item of memberDays) {
    await prisma.checkIn.create({
      data: {
        userId: member.id,
        conditionId: asthma.id,
        day: addDays(today, item.offset),
        energy: item.energy,
        note: item.note,
      },
    });
  }
  await prisma.checkIn.create({
    data: {
      userId: staff.id,
      conditionId: hay.id,
      day: addDays(today, -5),
      energy: 4,
      note: "A single older day that does not touch the current run.",
    },
  });
  await prisma.checkIn.create({
    data: {
      userId: staff.id,
      conditionId: hay.id,
      day: addDays(today, -1),
      energy: 2,
      note: "Longer commute, energy low.",
    },
  });
  await prisma.checkIn.create({
    data: {
      userId: staff.id,
      conditionId: hay.id,
      day: today,
      energy: 3,
      note: "Desk day, energy even.",
    },
  });

  await prisma.appointment.create({
    data: {
      userId: member.id,
      conditionId: asthma.id,
      title: "Clinic conversation",
      startsAt: atTime(addDays(today, 11), 10, 30),
      place: "Riverside practice, room 2",
      status: "planned",
      note: "Bring the last few check-in notes if I want my own words on paper.",
    },
  });
  await prisma.appointment.create({
    data: {
      userId: member.id,
      conditionId: asthma.id,
      title: "Annual review",
      startsAt: atTime(addDays(today, -20), 14, 0),
      place: "Riverside practice",
      status: "kept",
      note: "I marked this kept after I went. The log did not tell me what to say.",
    },
  });
  await prisma.appointment.create({
    data: {
      userId: staff.id,
      conditionId: hay.id,
      title: "Seasonal check on the calendar",
      startsAt: atTime(addDays(today, 6), 9, 15),
      place: "Grove Walk rooms",
      status: "planned",
      note: "A date Samir does not want to lose.",
    },
  });

  await prisma.notification.create({
    data: {
      userId: member.id,
      title: "Welcome to Steady Day",
      body: "Your log is ready for a condition name, a daily check-in, and appointment dates. This is not medical advice.",
      read: true,
      createdAt: addDays(today, -1),
    },
  });

  await prisma.job.create({
    data: {
      type: "STREAK_COUNT",
      payload: streakPayload(member.id),
      status: "pending",
      createdById: admin.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "STREAK_COUNT",
      payload: streakPayload(staff.id),
      status: "pending",
      createdById: admin.id,
    },
  });
  await processDueJobs();

  await prisma.job.create({
    data: {
      type: "STREAK_COUNT",
      payload: streakPayload(member.id),
      status: "pending",
      runAt: addDays(today, 2),
      createdById: admin.id,
    },
  });
  await prisma.job.create({
    data: {
      type: "STREAK_COUNT",
      payload: "{",
      status: "failed",
      attempts: 1,
      lastError: "STREAK_COUNT payload is not valid JSON.",
      createdById: admin.id,
    },
  });

  await prisma.blogPost.create({
    data: {
      slug: "naming-a-condition",
      title: "Name the condition in your own words",
      excerpt: "The condition field is a label you type. Steady Day does not pick it, and it does not turn the label into a diagnosis.",
      authorName: "Helen Marsh",
      published: true,
      content: article([
        "People already have a name for what they live with. Sometimes it is the clinical word. Sometimes it is a phrase the household uses. Steady Day stores that string and lets you pause it when you are not tracking it.",
        "A paused name stays on the account so you do not have to invent it again. Check-ins that were linked to it keep the link. Nothing in the pause tells you to change what you already do.",
        "If you look after more than one name, add a second condition. The streak still counts days, not names. A day with any check-in counts, whether or not you attached a condition.",
        "The name is not a chart code. If you need a formal record, keep that with the clinician who holds it. This log is the notebook beside that record.",
      ]),
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "what-energy-means",
      title: "What the energy numbers mean here",
      excerpt: "1 to 5 is a personal scale with plain labels. It is not a clinical score and it does not predict tomorrow.",
      authorName: "Helen Marsh",
      published: true,
      content: article([
        "Each check-in asks for one whole number. 1 is drained, 2 is low, 3 is even, 4 is lifted, and 5 is bright. The hints under the radios are reminders of those words. They are not a test you can pass or fail.",
        "The same number can mean different things in June and in January. That is why the note sits next to it. A future you will care more about the sentence than about the digit.",
        "Steady Day will not tell you that a 2 means you should rest, or that a 5 means you should do more. It will not compare you with anyone else. The studio charts only count how many check-ins used each number.",
        "If a day feels urgent, do not wait for a number to explain it. Contact the people who provide your care, or local emergency services if you are in danger.",
      ]),
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "bringing-notes-to-an-appointment",
      title: "Bring your own notes to an appointment",
      excerpt: "An appointment row remembers a date, a place, and a title. Printing a check-in gives you your words on paper. It does not write a script for the visit.",
      authorName: "Helen Marsh",
      published: true,
      content: article([
        "Appointment dates are easy to lose when they live in a text thread. Steady Day keeps the title, the clock time, the place, and a status you update later: planned, kept, or missed.",
        "The note on an appointment is for what you want to remember to carry. It might be a question you thought of, or a reminder of which check-in days you want to reread. The app does not generate questions for you.",
        "You can print a single check-in. The page is your sentence and the energy you picked. Handing that paper to someone is your choice. The software does not send it anywhere.",
        "Marking a visit kept is a record of attendance. It is not an outcome, and it is not advice about what should happen next time.",
      ]),
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "how-a-streak-is-counted",
      title: "How a streak is counted",
      excerpt: "A streak is the current run of calendar days that each contain a check-in. A gap ends the run. Older notes stay.",
      authorName: "Helen Marsh",
      published: true,
      content: article([
        "Start at today if today has a check-in. If today is empty and yesterday has one, start at yesterday. Then walk backward one day at a time. Stop at the first missing day. The number of steps is the streak.",
        "A check-in eight days ago does not extend a five-day run if the days between are empty. That older row is still on the log. The streak is only the current run.",
        "The STREAK_COUNT job stores the number on the account when the streakEnabled flag is on. If someone turns the flag off, the job refuses and the stored number stays put. The streak page still shows a live count from the dates, so you can see the rule even when the job is paused.",
        "The count is not a prize and not a measure of health. Missing a day is allowed. The next check-in simply starts a new run.",
      ]),
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "draft-studio-notes",
      title: "Draft: what the studio desk is for",
      excerpt: "Unpublished notes for the people who run an install. Staff edit logs. They do not edit roles or delete accounts.",
      authorName: "Helen Marsh",
      published: false,
      content: article([
        "This draft stays off the public journal until an admin publishes it. The studio desk lists accounts, jobs, and the audit trail.",
        "Staff can queue STREAK_COUNT and process due jobs. Staff cannot open the role editor to change permissions, and the delete account button is absent for them. The server checks the same rules if a form is posted anyway.",
      ]),
    },
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Idris Cole",
        role: "Keeps a migraine name on the log",
        quote: "I can see which days I actually checked in. The streak is just that count, which is what I wanted.",
        sortOrder: 1,
      },
      {
        name: "June Park",
        role: "Tracks a thyroid condition she named herself",
        quote: "The appointment date stays on the calendar until I mark it kept. I stopped losing Tuesdays in a message thread.",
        sortOrder: 2,
      },
      {
        name: "Mateo Ruiz",
        role: "Writes a one-line note most mornings",
        quote: "Energy is a number I pick. The sentence next to it is the part I reread. Nobody sends me a plan.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Porch",
        price: "$0",
        period: "month",
        description: "One person, on a single install, keeping their own day.",
        features: "Condition names you type\nDaily check-ins\nAppointment dates\nA personal streak\nCSV of your own rows",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Household",
        price: "$8",
        period: "month",
        description: "A shared install with a staff desk for the people who help file dates.",
        features: "Everything in Porch\nStaff log editing\nSTREAK_COUNT queue\nJournal editing\nIn-app notices",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Studio",
        price: "$24",
        period: "month",
        description: "The full admin desk for the person who runs the install.",
        features: "Everything in Household\nRole permissions\nAccount deletion\nAudit trail\nInstall-wide CSV\nstreakEnabled flag",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Leaf mark",
        path: "/marks/leaf.svg",
        mime: "image/svg+xml",
        note: "Sage tile used as the small brand mark.",
      },
      {
        name: "Warm paper sample",
        path: "/marks/paper.svg",
        mime: "image/svg+xml",
        note: "A flat drawing of the day card, not a photo of a person.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Priya Nand",
      email: "priya.nand@example.com",
      subject: "CSV of a month of check-ins",
      message: "Hello. I would like to confirm that a member can download only their own check-ins, and that the file does not include anyone else. Thank you.",
      userId: member.id,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.install",
      entity: "Setting",
      entityId: "streakEnabled",
      detail: "Seeded Steady Day with a five-day check-in run for Nora Hale and streakEnabled on.",
    },
  });

  const nora = await prisma.user.findUnique({ where: { email: "user@steadyday.test" } });
  if (!nora || nora.streakCount !== 5) {
    throw new Error(`Expected a stored 5-day streak for Nora Hale, found ${nora?.streakCount ?? "no user"}.`);
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
