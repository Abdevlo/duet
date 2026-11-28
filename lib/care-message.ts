/**
 * The personal message on the cycle card, chosen from her check-in for today.
 * Edit the wording freely: {pet} becomes what he calls her. "her" is read by her, "him" is advice for him.
 */
import { CRAVINGS, FLOW, SUPPORT_NEEDS, SYMPTOMS } from "./constants";
import type { Checkin } from "./types";

type Line = { her: string; him: string };

const MAIN = {
  severePain: [
    { her: "That pain sounds really rough, {pet}. Heat pack, blanket, and don't lift a finger. I've got you.", him: "She's in a lot of pain. Bring the heat pack and take over whatever needs doing." },
    { her: "I hate that you're hurting this much, {pet}. Curl up and let me look after you.", him: "Her pain is high today. Be close, keep her warm and ask if she has what she needs for it." },
    { her: "Nothing on your list matters more than you right now, {pet}. Rest, okay?", him: "It's a heavy pain day. Clear her plate and let her rest." },
  ],
  lowMood: [
    { her: "Rough one, {pet}? You don't have to be okay. Come here.", him: "She's feeling low. Reach out first, and listen before trying to fix anything." },
    { her: "Heavy day, {pet}? I'm on your side, even on the grumpy ones.", him: "Her mood is low. A call, a hug or her favourite thing would go a long way." },
    { her: "You can tell me all of it, {pet}, or none of it. I'm here either way.", him: "She's having a hard time. Ask gently if she wants to talk or just wants company." },
  ],
  body: [
    { her: "Your body's working hard today, {pet}. Slow is perfectly fine.", him: "Her period is taking it out of her. Keep plans light and help without being asked." },
    { her: "Go easy today, {pet}. Warm things, soft clothes, zero guilt.", him: "She's uncomfortable today. A warm drink and one chore off her list would help." },
  ],
  feelings: [
    { her: "Big feelings are allowed, {pet}. None of them make me love you less.", him: "Emotions are close to the surface. Be patient and don't take sharp words to heart." },
    { her: "If today feels like too much, {pet}, one breath at a time. I'm right here.", him: "She's feeling a lot today. Reassure her and keep things calm." },
  ],
  symptoms: [
    { her: "I saw you're dealing with {symptom}, {pet}. Be kind to yourself today.", him: "She's dealing with {symptom}. Check on her and make the day a bit easier." },
    { her: "{symptom} again? Poor you, {pet}. Water, rest, and tell me if it gets worse.", him: "{symptom} is bothering her. Offer water, comfort and a quieter evening." },
  ],
  tired: [
    { her: "Running on empty, {pet}? Nap if you can. The world will wait.", him: "She's short on sleep or energy. Don't plan anything big, and help her get to bed early." },
    { her: "Sleepy {pet} today. Do the one important thing, then be lazy with my full approval.", him: "She's tired. Take something off her to-do list." },
  ],
  happy: [
    { her: "Look at you glowing today, {pet}. I love seeing you like this.", him: "She's in a great mood. Join in: plan something small and fun together." },
    { her: "Good day, {pet}? Tell me everything, I want to hear what made you smile.", him: "She's feeling good. Ask what made her day and enjoy it with her." },
    { her: "My happy {pet}. Save a little of that smile for me.", him: "She's bright today. A lovely time for a date or a real compliment." },
  ],
  okay: [
    { her: "A steady kind of day, {pet}? I'm thinking of you anyway.", him: "An ordinary day for her. A small sweet message would still land." },
    { her: "Thanks for checking in, {pet}. Hope something nice finds you today.", him: "Nothing worrying today. Tell her something you love about her." },
  ],
} satisfies Record<string, Line[]>;

/** A second line for what she asked for, by SUPPORT_NEEDS id. */
const NEEDS: Record<string, Line> = {
  hugs: { her: "A very long hug is coming your way.", him: "She asked for hugs." },
  space: { her: "Take all the space you need. I'm a message away.", him: "She asked for some space, so give it kindly and let her know you're around." },
  talk: { her: "Whenever you're ready to talk, I'm listening.", him: "She wants a good talk, so make unhurried time." },
  food: { her: "Snacks are officially my responsibility.", him: "She'd love food or snacks." },
  chores: { her: "Leave the chores. They're mine today.", him: "She asked for help with chores." },
  reassure: { her: "In case you need to hear it: I love you, and you're doing so well.", him: "She needs reassurance, so tell her plainly that you love her." },
  fun: { her: "Let's find something silly to take your mind off it.", him: "She wants distraction and fun." },
  rest: { her: "Quiet rest it is. Nobody bothers you.", him: "She wants quiet rest." },
};

/** A second line for a craving, by CRAVINGS id. */
const CRAVING_LINES: Record<string, Line> = {
  chocolate: { her: "And yes, that chocolate craving is very valid.", him: "She's craving chocolate." },
  salty: { her: "Salty snacks are a medical necessity today.", him: "She's craving something salty." },
  sweet: { her: "Go get that something sweet.", him: "She's craving something sweet." },
  carbs: { her: "Carbs are love. Have the good ones.", him: "She's craving carbs." },
  warm: { her: "A warm drink would suit you right now.", him: "She'd love a warm drink." },
  fresh: { her: "Some fresh fruit for you, coming right up.", him: "She's craving fresh fruit." },
};

/** Symptoms about how she feels rather than her body, handled by the `feelings` lines. */
const FEELINGS = ["weepy", "anxious", "irritable"];
/** Words that read naturally inside "dealing with …". */
const SYMPTOM_WORDS: Record<string, string> = {
  cramps: "cramps", headache: "a headache", bloating: "bloating", tender: "tenderness", backache: "backache",
  acne: "breakouts", nausea: "nausea", fatigue: "fatigue", focus: "brain fog",
};

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Same date, same wording; different days rotate through the options. */
const pick = (lines: Line[], date: string) => lines[Math.floor(Date.parse(`${date}T00:00:00Z`) / 86_400_000) % lines.length];

function situation(c: Checkin): { key: keyof typeof MAIN; symptom?: string } | null {
  const { data, energy } = c;
  const mood = data.moods?.night ?? data.moods?.morning ?? c.mood;
  const symptoms = SYMPTOMS.filter((s) => data.symptoms?.includes(s.id)).map((s) => s.id as string);
  const physical = symptoms.find((s) => !FEELINGS.includes(s));
  const pain = data.pain ?? 0;

  if (pain >= 7) return { key: "severePain" };
  if (mood != null && mood <= 2) return { key: "lowMood" };
  if (data.flow === FLOW.indexOf("Heavy") || pain >= 4) return { key: "body" };
  if (symptoms.some((s) => FEELINGS.includes(s))) return { key: "feelings" };
  if (physical) return { key: "symptoms", symptom: SYMPTOM_WORDS[physical] };
  if ((data.sleepHours != null && data.sleepHours < 6) || (data.sleepQuality != null && data.sleepQuality <= 2) || (energy != null && energy <= 2)) return { key: "tired" };
  if (mood != null && mood >= 4) return { key: "happy" };

  const logged = mood != null || energy != null || data.pain != null || data.flow != null || data.sleepHours != null || data.sleepQuality != null ||
    data.wellbeing != null || !!data.needs?.length || !!data.cravings?.length;
  return logged ? { key: "okay" } : null;
}

/**
 * `checkin` must already be privacy-filtered for the reader. Returns null when there is nothing to respond to.
 * Notes are never read.
 */
export function careMessage(checkin: Checkin | null | undefined, date: string, pet: string): Line | null {
  if (!checkin) return null;
  const found = situation(checkin);
  if (!found) return null;

  const need = SUPPORT_NEEDS.find((n) => checkin.data.needs?.includes(n.id));
  const craving = CRAVINGS.find((n) => checkin.data.cravings?.includes(n.id));
  const extra = need ? NEEDS[need.id] : craving ? CRAVING_LINES[craving.id] : null;
  const main = pick(MAIN[found.key], date);

  const fill = (text: string) => capital(text.replace(/\{symptom\}/g, found.symptom ?? "").replace(/\{pet\}/g, pet));
  // He gets both the request and the craving, since each is something he can act on.
  const hisExtras = [need && NEEDS[need.id].him, craving && CRAVING_LINES[craving.id].him].filter(Boolean);
  return {
    her: [fill(main.her), extra?.her].filter(Boolean).join(" "),
    him: [fill(main.him), ...hisExtras].join(" "),
  };
}
