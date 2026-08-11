import { getClockView, MINUTES_PER_DAY } from "./clock.js";
import { JOB_IDS, PLACE_IDS } from "./content.js";
import { adjustNeeds, adjustRelationship, appendEvent, changeMoney, clamp } from "./journal.js";
import { drawRandom } from "./random.js";
import { cloneGameState } from "./save.js";
import { advanceTime } from "./time.js";
import type { ActionChoice, ActionResult, GameState, LifeEvent, OpportunityState } from "./types.js";

const MAYA_ID = "person.core.fictional.maya";
const WEEK_END = 7 * MINUTES_PER_DAY;

export function getAvailableActions(state: GameState): ActionChoice[] {
  const location = state.player.locationId;
  const project = state.player.musicProject;
  const employment = state.player.employment;
  const actions: ActionChoice[] = [
    choice(state, "action.time.wait", "recover", "Take one hour", "Let the city and calendar move without committing to a larger task.", 60, 0),
    choice(
      state,
      "action.needs.eat_home",
      "recover",
      "Make a pantry meal",
      "Use one meal at home. Cheap, quick, and stabilizing.",
      30,
      0,
      { placeId: PLACE_IDS.home, allowed: state.player.pantryMeals > 0, reason: "The pantry is empty." },
    ),
    choice(
      state,
      "action.needs.buy_meal",
      "buy_sell",
      "Buy a hot meal",
      "Spend a little money to recover nourishment without stocking the pantry.",
      35,
      -11,
      { placeId: PLACE_IDS.boulevard, allowed: state.player.cash >= 11, reason: "You need $11." },
    ),
    choice(
      state,
      "action.needs.groceries",
      "buy_sell",
      "Buy groceries",
      "Trade $24 and some time for four pantry meals.",
      45,
      -24,
      {
        placeId: location === PLACE_IDS.market ? PLACE_IDS.market : PLACE_IDS.boulevard,
        allowed: state.player.cash >= 24 && (location === PLACE_IDS.market || location === PLACE_IDS.boulevard),
        reason: state.player.cash < 24 ? "You need $24." : "Groceries are available at the Boulevard or market.",
      },
    ),
    choice(
      state,
      "action.needs.sleep",
      "recover",
      "Sleep",
      "Compress eight hours and restore meaningful capacity.",
      480,
      0,
      { placeId: PLACE_IDS.home, featured: state.player.needs.energy < 35 },
    ),
    choice(
      state,
      "action.needs.park_break",
      "recover",
      "Take a real breather",
      "Step away from the pressure. It will not solve the bills, but it makes the next choice clearer.",
      60,
      0,
      { placeId: PLACE_IDS.park },
    ),
    choice(
      state,
      "action.social.call_maya",
      "connect",
      "Call Maya",
      "Keep a real friendship alive instead of treating contacts like unlock tokens.",
      30,
      0,
      { featured: state.player.needs.social < 35 },
    ),
    choice(
      state,
      "action.social.meet_maya",
      "connect",
      "Meet Maya at the park",
      "Spend two unhurried hours with a trusted friend.",
      120,
      -6,
      { placeId: PLACE_IDS.park, allowed: state.player.cash >= 6, reason: "You need $6 for the shared snack." },
    ),
    choice(
      state,
      "action.music.practice",
      "learn",
      "Practice the set",
      "Build music and performance skill before the next public chance.",
      90,
      0,
      {
        placeId: PLACE_IDS.home,
        allowed: state.player.needs.energy >= 12,
        reason: "You are too depleted to get useful practice right now.",
        featured: activeOpportunity(state, "opportunity.music.open_mic_01")?.status === "available",
      },
    ),
    choice(
      state,
      "action.music.create",
      "create",
      project.stage === "concept" ? "Draft Hills Between Us" : "Refine Hills Between Us",
      "Turn time, skill, and creative focus into a stronger piece of work.",
      120,
      0,
      { placeId: PLACE_IDS.home, allowed: state.player.needs.energy >= 15, reason: "Rest before asking for focused creative work." },
    ),
    choice(
      state,
      "action.music.promote",
      "organize",
      "Share a rehearsal clip",
      "Spend $8 on a small, deliberate local push. Awareness helps only when there is something worth hearing.",
      60,
      -8,
      {
        allowed: project.progress >= 30 && state.player.cash >= 8,
        reason: project.progress < 30 ? "Build the project to 30% first." : "You need $8.",
      },
    ),
    choice(
      state,
      "action.music.release",
      "create",
      "Release Hills Between Us",
      "Put the current version into the world. Timing, quality, awareness, and a little luck shape the response.",
      90,
      0,
      {
        allowed: project.progress >= 65 && project.stage !== "released",
        reason: project.stage === "released" ? "The track is already released." : "Refine the project to 65% first.",
      },
    ),
    choice(
      state,
      "action.job.apply_counter",
      "work",
      "Ask about the counter shift",
      "Make the local job lead real. Your first shift will be tomorrow morning.",
      60,
      0,
      opportunityRules(state, "opportunity.job.counter_01", PLACE_IDS.boulevard),
    ),
    choice(
      state,
      "action.job.accept_market",
      "work",
      "Take the market's second chance",
      "Accept steadier work with a longer commute.",
      60,
      0,
      opportunityRules(state, "opportunity.recovery.market_01", PLACE_IDS.market),
    ),
    choice(
      state,
      "action.job.accept_community",
      "work",
      "Take the community desk role",
      "Choose lower pay and stronger local connections near the listening room.",
      60,
      0,
      opportunityRules(state, "opportunity.job.community_01", PLACE_IDS.community),
    ),
    choice(
      state,
      "action.job.work_shift",
      "work",
      employment ? `Work ${state.jobs[employment.jobId]?.title ?? "shift"}` : "Work shift",
      employment ? "Compress the routine work while keeping its time, energy, commute, and reliability costs." : "Secure a job first.",
      employment ? state.jobs[employment.jobId]?.shiftMinutes ?? 240 : 240,
      employment ? ((state.jobs[employment.jobId]?.shiftMinutes ?? 240) / 60) * employment.hourlyWage : 0,
      shiftRules(state),
    ),
    choice(
      state,
      "action.music.perform_open_mic",
      "create",
      "Play the open mic",
      "Perform the current set. A rough night still creates experience, a contact, and a story.",
      120,
      0,
      opportunityRules(state, "opportunity.music.open_mic_01", PLACE_IDS.venue, true),
    ),
    choice(
      state,
      "action.music.play_paid_gig",
      "work",
      "Play the neighborhood set",
      "A short paid set created by showing up earlier in the week.",
      150,
      55,
      opportunityRules(state, "opportunity.music.paid_gig_01", PLACE_IDS.venue, true),
    ),
    choice(
      state,
      "action.housing.pay_rent",
      "maintain",
      `Pay rent ($${state.rent.amount})`,
      "Stabilize housing before the deadline.",
      10,
      -state.rent.amount,
      {
        allowed: (state.rent.status === "upcoming" || state.rent.status === "due" || state.rent.status === "late") && state.player.cash >= state.rent.amount,
        reason:
          state.rent.status === "paid" || state.rent.status === "resolved_with_help"
            ? "This week's housing obligation is resolved."
            : `You need $${state.rent.amount}.`,
        featured: state.clock.minute >= state.rent.dueMinute - MINUTES_PER_DAY,
      },
    ),
    choice(
      state,
      "action.recovery.housing_call",
      "recover",
      "Call Maya and be honest",
      "Explore a temporary shared-housing solution after rent trouble. Failure opens a recovery branch; it does not erase the save.",
      60,
      0,
      opportunityRules(state, "opportunity.recovery.housing_01", undefined, true),
    ),
  ];

  return actions;
}

export function performAction(state: GameState, actionId: string): ActionResult {
  const available = getAvailableActions(state).find((action) => action.id === actionId);
  if (!available) return unavailable(state, actionId, "That action is not part of this scenario.");
  if (!available.enabled) return unavailable(state, actionId, available.disabledReason ?? "That action is not available yet.");

  const initialEventCount = state.journal.length;
  let draft = cloneGameState(state);
  let outcome: ActionResult["outcome"] = "success";
  let message = available.title;

  switch (actionId) {
    case "action.time.wait":
      draft = spendTime(draft, 60, "taking an hour to reassess");
      message = "An hour passed. The city kept moving.";
      break;
    case "action.needs.eat_home":
      draft.player.pantryMeals -= 1;
      draft = spendTime(draft, 30, "making a pantry meal");
      adjustNeeds(draft, { nourishment: 24, energy: 4, stress: -2 });
      appendEvent(draft, simpleEvent("need", "A meal at home", "One pantry meal turned time at home into usable energy.", { nourishment: 24 }));
      message = "A simple meal steadied the day.";
      break;
    case "action.needs.buy_meal":
      changeMoney(draft, -11, { category: "food", sourceId: actionId, description: "A hot meal on the Boulevard." });
      draft = spendTime(draft, 35, "getting a hot meal");
      adjustNeeds(draft, { nourishment: 29, energy: 5, stress: -3 });
      message = "The meal helped; the receipt still matters.";
      break;
    case "action.needs.groceries":
      changeMoney(draft, -24, { category: "food", sourceId: actionId, description: "Four pantry meals from local groceries." });
      draft.player.pantryMeals += 4;
      draft = spendTime(draft, 45, "shopping for groceries");
      adjustNeeds(draft, { housingSecurity: 2, stress: -2 });
      message = "The pantry has four more meals.";
      break;
    case "action.needs.sleep":
      draft = spendTime(draft, 480, "sleeping");
      adjustNeeds(draft, { energy: 67, stress: -18, nourishment: -4 });
      appendEvent(draft, simpleEvent("need", "Rested", "Eight compressed hours restored real capacity.", { energy: 67, stress: -18 }));
      message = "You wake with options again.";
      break;
    case "action.needs.park_break":
      draft = spendTime(draft, 60, "taking a quiet break");
      adjustNeeds(draft, { energy: 6, stress: -13, purpose: 2 });
      message = "The pressure is still real, but it is quieter.";
      break;
    case "action.social.call_maya":
      draft = spendTime(draft, 30, "calling Maya");
      adjustNeeds(draft, { social: 12, stress: -4 });
      adjustRelationship(draft, MAYA_ID, { familiarity: 2, trust: 2, reliability: 2 });
      appendEvent(draft, relationshipEvent("A call that mattered", "Maya heard what the week actually felt like.", { trust: 2, social: 12 }));
      message = "The friendship feels a little less like background scenery.";
      break;
    case "action.social.meet_maya":
      changeMoney(draft, -6, { category: "food", sourceId: actionId, description: "A shared snack at Memorial Park." });
      draft = spendTime(draft, 120, "meeting Maya at the park");
      adjustNeeds(draft, { social: 24, stress: -14, purpose: 5, energy: 2 });
      adjustRelationship(draft, MAYA_ID, { familiarity: 5, trust: 5, affection: 4, reliability: 3 });
      appendEvent(draft, relationshipEvent("Two unhurried hours", "Time with Maya strengthened a relationship the hard week may need later.", { trust: 5, social: 24 }));
      message = "You leave with a stronger relationship, not a generic buff.";
      break;
    case "action.music.practice": {
      const roll = draw(draft);
      draft = roll.state;
      const skillGain = 2 + Math.floor(roll.value * 3);
      draft = spendTime(draft, 90, "practicing music");
      draft.player.skills.music = clamp(draft.player.skills.music + skillGain);
      draft.player.skills.performance = clamp(draft.player.skills.performance + 2);
      draft.player.musicProject.quality = clamp(draft.player.musicProject.quality + 3 + Math.floor(roll.value * 4));
      draft.player.musicProject.investedMinutes += 90;
      adjustNeeds(draft, { energy: -8, purpose: 10, stress: -3 });
      appendEvent(draft, creativeEvent("The set tightened up", `Practice added ${skillGain} music skill and made the next performance less of a leap.`, { music: skillGain }));
      message = "The set sounds more intentional.";
      break;
    }
    case "action.music.create": {
      const roll = draw(draft);
      draft = roll.state;
      const progress = 13 + Math.floor(draft.player.aptitudes.creativity / 20) + Math.floor(roll.value * 7);
      draft = spendTime(draft, 120, "working on the song");
      const project = draft.player.musicProject;
      project.progress = clamp(project.progress + progress);
      project.quality = clamp(project.quality + 7 + Math.floor(roll.value * 5));
      project.investedMinutes += 120;
      project.stage = project.progress >= 65 ? "ready" : project.progress >= 40 ? "refined" : "draft";
      draft.player.skills.music = clamp(draft.player.skills.music + 2);
      adjustNeeds(draft, { energy: -12, purpose: 14, stress: 2 });
      appendEvent(draft, creativeEvent("Hills Between Us moved forward", `${progress}% of meaningful project progress came from a focused session.`, { projectProgress: progress }));
      message = `${project.title} is now ${Math.round(project.progress)}% ready.`;
      break;
    }
    case "action.music.promote":
      changeMoney(draft, -8, { category: "project", sourceId: actionId, description: "A focused local rehearsal-clip promotion." });
      draft = spendTime(draft, 60, "sharing a rehearsal clip");
      draft.player.musicProject.investedMoney += 8;
      draft.player.musicProject.awareness = clamp(draft.player.musicProject.awareness + 14);
      draft.player.skills.networking = clamp(draft.player.skills.networking + 2);
      adjustNeeds(draft, { purpose: 5, stress: 2 });
      message = "A small local audience now knows the name.";
      break;
    case "action.music.release": {
      const roll = draw(draft);
      draft = roll.state;
      draft = spendTime(draft, 90, "releasing the track");
      const project = draft.player.musicProject;
      const responseScore = project.quality * 0.45 + project.awareness * 0.35 + draft.player.reputations.creative * 0.2 + roll.value * 20;
      const audienceGain = Math.max(3, Math.floor(responseScore / 4));
      project.stage = "released";
      project.audience += audienceGain;
      draft.player.reputations.creative = clamp(draft.player.reputations.creative + Math.max(2, Math.floor(responseScore / 15)));
      adjustNeeds(draft, { purpose: 18, stress: responseScore < 35 ? 7 : -3 });
      outcome = responseScore >= 50 ? "success" : responseScore >= 32 ? "mixed" : "setback";
      appendEvent(draft, creativeEvent("Hills Between Us was released", `${audienceGain} people found the first release. It was ${outcome === "success" ? "a promising start" : outcome === "mixed" ? "modest but real" : "quiet, with useful lessons"}.`, { audience: audienceGain }, 3));
      message = `The release reached ${audienceGain} people. The catalog now exists.`;
      break;
    }
    case "action.job.apply_counter":
      draft = acceptJob(draft, JOB_IDS.cafe, "opportunity.job.counter_01");
      draft = spendTime(draft, 60, "talking through the counter opening");
      message = "You have a nearby job and a first shift tomorrow at 9:00 AM.";
      break;
    case "action.job.accept_market":
      draft = acceptJob(draft, JOB_IDS.market, "opportunity.recovery.market_01");
      draft = spendTime(draft, 60, "starting over at the market");
      outcome = "mixed";
      message = "The commute is harder, but income is moving again.";
      break;
    case "action.job.accept_community":
      draft = acceptJob(draft, JOB_IDS.community, "opportunity.job.community_01");
      draft = spendTime(draft, 60, "joining the community desk");
      adjustNeeds(draft, { purpose: 5, social: 4 });
      draft.player.reputations.local = clamp(draft.player.reputations.local + 4);
      message = "The pay is modest, but the work puts you inside the neighborhood network.";
      break;
    case "action.job.work_shift": {
      let employment = draft.player.employment!;
      const job = requireJob(draft, employment.jobId);
      employment.nextShiftMinute = (employment.nextShiftMinute ?? draft.clock.minute) + MINUTES_PER_DAY;
      employment.status = "employed";
      draft = spendTime(draft, job.shiftMinutes, "working a compressed shift");
      employment = draft.player.employment!;
      const pay = (job.shiftMinutes / 60) * employment.hourlyWage;
      changeMoney(draft, pay, { category: "wage", sourceId: job.id, description: `${job.employerName} shift wages.` });
      employment.shiftsWorked += 1;
      employment.performance = clamp(employment.performance + 3);
      employment.reliability = clamp(employment.reliability + 4);
      draft.player.skills[job.skill] = clamp(draft.player.skills[job.skill] + 3);
      draft.player.reputations.professional = clamp(draft.player.reputations.professional + 2);
      adjustNeeds(draft, { energy: -22, nourishment: -8, stress: 10, purpose: 4 });
      appendEvent(draft, {
        type: "job",
        title: "A shift completed",
        summary: `${job.shiftMinutes / 60} hours became $${pay.toFixed(2)}, experience, fatigue, and a stronger reliability record.`,
        placeId: job.placeId,
        causes: [job.id],
        deltas: { cash: pay, reliability: 4, energy: -22 },
        importance: 2,
      });
      message = `Shift complete. $${pay.toFixed(2)} earned.`;
      break;
    }
    case "action.music.perform_open_mic":
      ({ state: draft, outcome, message } = performOpenMic(draft));
      break;
    case "action.music.play_paid_gig":
      draft = spendTime(draft, 150, "playing a neighborhood set");
      changeMoney(draft, 55, { category: "gig", sourceId: actionId, description: "Beechview neighborhood-set payment." });
      completeOpportunity(draft, "opportunity.music.paid_gig_01");
      draft.player.musicProject.performances += 1;
      draft.player.musicProject.revenue += 55;
      draft.player.musicProject.audience += 12;
      draft.player.reputations.creative = clamp(draft.player.reputations.creative + 7);
      adjustNeeds(draft, { energy: -18, purpose: 18, social: 10, stress: -3 });
      appendEvent(draft, creativeEvent("The hobby paid", "An open mic connection became a $55 neighborhood set—the first proof of a possible side path.", { cash: 55, audience: 12 }, 3));
      message = "The set paid $55 and made the next gig easier to imagine.";
      break;
    case "action.housing.pay_rent":
      draft = spendTime(draft, 10, "paying rent");
      changeMoney(draft, -draft.rent.amount, { category: "housing", sourceId: "obligation.save.rent", description: "The week's rent obligation." });
      draft.rent.status = "paid";
      completeOpportunity(draft, "opportunity.recovery.housing_01");
      adjustNeeds(draft, { housingSecurity: 26, stress: -14 });
      appendEvent(draft, {
        type: "housing",
        title: "Housing held steady",
        summary: "Rent was paid. The smaller cash balance bought stability and room to plan.",
        causes: ["obligation.save.rent"],
        deltas: { cash: -draft.rent.amount, housingSecurity: 26 },
        importance: 3,
      });
      message = "Rent is paid for the week.";
      break;
    case "action.recovery.housing_call": {
      draft = spendTime(draft, 60, "having an honest housing conversation");
      const relationship = draft.player.relationships[MAYA_ID];
      const helpScore = (relationship?.trust ?? 0) + (relationship?.reliability ?? 0) + draft.player.reputations.local;
      const contribution = Math.min(90, draft.player.cash);
      if (contribution > 0) {
        changeMoney(draft, -contribution, { category: "housing", sourceId: actionId, description: "Contribution toward a temporary shared-housing plan." });
      }
      draft.rent.status = "resolved_with_help";
      adjustNeeds(draft, { housingSecurity: helpScore >= 90 ? 30 : 20, stress: -18, social: 8 });
      adjustRelationship(draft, MAYA_ID, { trust: 8, affection: 4, tension: 2 });
      completeOpportunity(draft, "opportunity.recovery.housing_01");
      outcome = contribution < draft.rent.amount ? "mixed" : "success";
      appendEvent(draft, {
        type: "recovery",
        title: "A setback became a shared plan",
        summary: `Maya helped find a temporary room-share arrangement. $${contribution.toFixed(2)} covered what it could; honesty covered the gap.`,
        actorIds: [draft.player.id, MAYA_ID],
        causes: ["opportunity.recovery.housing_01"],
        deltas: { cash: -contribution, housingSecurity: helpScore >= 90 ? 30 : 20, trust: 8 },
        importance: 3,
      });
      message = "Housing is stable enough to continue, and the relationship changed with it.";
      break;
    }
  }

  return {
    state: draft,
    actionId,
    success: true,
    outcome,
    message,
    newEventIds: draft.journal.slice(initialEventCount).map((event) => event.id),
  };
}

export function getSuggestedAction(state: GameState): ActionChoice | undefined {
  const enabled = getAvailableActions(state).filter((action) => action.enabled);
  return enabled.find((action) => action.featured) ?? enabled[0];
}

export function advanceToNextDecision(state: GameState, maximumMinutes = 8 * 60): GameState {
  const futureTimes = [state.rent.dueMinute, state.player.employment?.nextShiftMinute, ...state.opportunities.map((item) => item.availableFromMinute)]
    .filter((minute): minute is number => typeof minute === "number" && minute > state.clock.minute)
    .sort((left, right) => left - right);
  const target = Math.min(state.clock.minute + maximumMinutes, futureTimes[0] ?? state.clock.minute + maximumMinutes, WEEK_END);
  return advanceTime(state, Math.max(0, target - state.clock.minute), { reason: "skipping to the next decision" });
}

function spendTime(state: GameState, minutes: number, reason: string): GameState {
  return advanceTime(state, minutes, { reason });
}

function acceptJob(state: GameState, jobId: string, opportunityId: string): GameState {
  const job = requireJob(state, jobId);
  state.player.employment = {
    jobId,
    status: "employed",
    hourlyWage: job.hourlyWage,
    performance: 50,
    reliability: 55,
    shiftsWorked: 0,
    shiftsMissed: 0,
    nextShiftMinute: nextOccurrence(state.clock.minute + 60, 9),
  };
  completeOpportunity(state, opportunityId);
  appendEvent(state, {
    type: "job",
    title: `Hired: ${job.title}`,
    summary: `${job.employerName} offered a start. Pay is $${job.hourlyWage.toFixed(2)}/hour; the commute remains part of the cost.`,
    placeId: job.placeId,
    causes: [job.id, opportunityId],
    deltas: { hourlyWage: job.hourlyWage },
    importance: 3,
  });
  return state;
}

function performOpenMic(state: GameState): { state: GameState; outcome: ActionResult["outcome"]; message: string } {
  let draft = state;
  const roll = draw(draft);
  draft = roll.state;
  draft = spendTime(draft, 120, "playing the open mic");
  const project = draft.player.musicProject;
  const score =
    draft.player.skills.performance * 0.65 +
    draft.player.aptitudes.presence * 0.25 +
    project.quality * 0.35 +
    roll.value * 30;
  const outcome: ActionResult["outcome"] = score >= 55 ? "success" : score >= 35 ? "mixed" : "setback";
  const audience = outcome === "success" ? 18 : outcome === "mixed" ? 9 : 3;
  project.performances += 1;
  project.audience += audience;
  project.awareness = clamp(project.awareness + audience);
  draft.player.skills.performance = clamp(draft.player.skills.performance + (outcome === "setback" ? 5 : 4));
  draft.player.reputations.creative = clamp(draft.player.reputations.creative + (outcome === "success" ? 8 : outcome === "mixed" ? 5 : 2));
  adjustNeeds(draft, { energy: -15, stress: outcome === "setback" ? 8 : -5, purpose: outcome === "setback" ? 7 : 16, social: 10 });
  completeOpportunity(draft, "opportunity.music.open_mic_01");
  appendEvent(draft, creativeEvent(
    outcome === "success" ? "The room leaned in" : outcome === "mixed" ? "A real first set" : "The set went sideways",
    outcome === "success"
      ? `A prepared set reached ${audience} people and earned an invitation back.`
      : outcome === "mixed"
        ? `Some moments landed and some did not. ${audience} people still became a first audience.`
        : `Nerves and rough edges showed. ${audience} people stayed, the skill grew, and the venue manager respected the recovery.`,
    { audience, performance: outcome === "setback" ? 5 : 4 },
    3,
  ));
  addPaidGigOpportunity(draft, outcome);
  return {
    state: draft,
    outcome,
    message:
      outcome === "success"
        ? "The set connected. A paid neighborhood slot followed."
        : outcome === "mixed"
          ? "Not perfect, but real—and it still opened a small paid slot."
          : "It was rough. Finishing the set still created experience and a modest second chance.",
  };
}

function addPaidGigOpportunity(state: GameState, openMicOutcome: ActionResult["outcome"]): void {
  if (state.opportunities.some((item) => item.id === "opportunity.music.paid_gig_01")) return;
  const start = Math.min(state.clock.minute + (openMicOutcome === "setback" ? 12 * 60 : 6 * 60), WEEK_END - 180);
  state.opportunities.push({
    id: "opportunity.music.paid_gig_01",
    definitionId: "opportunity.core.paid_local_set",
    title: openMicOutcome === "setback" ? "A short recovery slot" : "A paid neighborhood set",
    description:
      openMicOutcome === "setback"
        ? "The manager noticed you finished a difficult set. There is a small paid opening if you want another try."
        : "Showing up created a $55 set later in the week.",
    placeId: PLACE_IDS.venue,
    availableFromMinute: start,
    expiresAtMinute: Math.min(start + 2 * MINUTES_PER_DAY, WEEK_END),
    status: start <= state.clock.minute ? "available" : "upcoming",
    actionId: "action.music.play_paid_gig",
    source: "creative",
  });
}

function completeOpportunity(state: GameState, opportunityId: string): void {
  const opportunity = activeOpportunity(state, opportunityId);
  if (opportunity) opportunity.status = "completed";
}

function activeOpportunity(state: GameState, opportunityId: string): OpportunityState | undefined {
  return state.opportunities.find((opportunity) => opportunity.id === opportunityId);
}

function opportunityRules(
  state: GameState,
  opportunityId: string,
  placeId?: string,
  featured = false,
): Parameters<typeof choice>[7] {
  const opportunity = activeOpportunity(state, opportunityId);
  const available = opportunity?.status === "available";
  return {
    placeId,
    opportunityId,
    allowed: available,
    reason: !opportunity
      ? "That opportunity has not appeared."
      : opportunity.status === "upcoming"
        ? `Available ${getClockView(opportunity.availableFromMinute).label}.`
        : opportunity.status === "completed"
          ? "Already completed."
          : opportunity.status === "missed"
            ? "That opening has passed."
            : "That opportunity is not active.",
    featured: featured && available,
  };
}

function shiftRules(state: GameState): Parameters<typeof choice>[7] {
  const employment = state.player.employment;
  if (!employment || employment.status === "ended") return { allowed: false, reason: "Secure an active job first." };
  const job = state.jobs[employment.jobId];
  if (!job) return { allowed: false, reason: "The saved job definition is unavailable." };
  const shift = employment.nextShiftMinute;
  if (shift === undefined) return { allowed: false, reason: "No shift is scheduled." };
  const atWork = state.player.locationId === job.placeId;
  const inWindow = state.clock.minute >= shift - 60 && state.clock.minute <= shift + 120;
  return {
    placeId: job.placeId,
    allowed: atWork && inWindow,
    reason: !atWork ? `Travel to ${job.employerName}.` : state.clock.minute < shift - 60 ? `Shift begins ${getClockView(shift).label}.` : "This shift was missed.",
    featured: atWork && inWindow,
  };
}

function requireJob(state: GameState, jobId: string) {
  const job = state.jobs[jobId];
  if (!job) throw new Error(`Missing job definition: ${jobId}.`);
  return job;
}

function choice(
  state: GameState,
  id: string,
  family: ActionChoice["family"],
  title: string,
  description: string,
  durationMinutes: number,
  moneyDelta: number,
  rules: {
    placeId?: string;
    opportunityId?: string;
    allowed?: boolean;
    reason?: string;
    featured?: boolean;
  } = {},
): ActionChoice {
  let enabled = rules.allowed ?? true;
  let disabledReason = rules.reason;
  if (rules.placeId && state.player.locationId !== rules.placeId) {
    enabled = false;
    disabledReason = `Travel to ${state.places[rules.placeId]?.shortName ?? "the required place"}.`;
  }
  if (state.clock.minute + durationMinutes > state.clock.dayLimit * MINUTES_PER_DAY) {
    enabled = false;
    disabledReason = "The seven-day slice ends before this action would finish.";
  }
  return {
    id,
    family,
    title,
    description,
    durationMinutes,
    moneyDelta,
    placeId: rules.placeId,
    opportunityId: rules.opportunityId,
    enabled,
    disabledReason: enabled ? undefined : disabledReason,
    featured: rules.featured,
  };
}

function draw(state: GameState): { state: GameState; value: number } {
  const result = drawRandom(state.random);
  state.random = result.random;
  return { state, value: result.value };
}

function nextOccurrence(afterMinute: number, hour: number): number {
  const dayStart = Math.floor(afterMinute / MINUTES_PER_DAY) * MINUTES_PER_DAY;
  const today = dayStart + hour * 60;
  return today > afterMinute ? today : today + MINUTES_PER_DAY;
}

function unavailable(state: GameState, actionId: string, message: string): ActionResult {
  return { state: cloneGameState(state), actionId, success: false, outcome: "unavailable", message, newEventIds: [] };
}

function simpleEvent(
  type: LifeEvent["type"],
  title: string,
  summary: string,
  deltas: Record<string, number>,
  importance: LifeEvent["importance"] = 1,
): Omit<LifeEvent, "id" | "minute" | "actorIds" | "causes" | "shareability"> {
  return { type, title, summary, deltas, importance };
}

function creativeEvent(
  title: string,
  summary: string,
  deltas: Record<string, number>,
  importance: LifeEvent["importance"] = 2,
): ReturnType<typeof simpleEvent> {
  return simpleEvent("creative", title, summary, deltas, importance);
}

function relationshipEvent(title: string, summary: string, deltas: Record<string, number>): ReturnType<typeof simpleEvent> & { actorIds: string[] } {
  return { ...simpleEvent("relationship", title, summary, deltas, 2), actorIds: ["person.save.player", MAYA_ID] };
}
