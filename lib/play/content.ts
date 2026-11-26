export type Prompt = { id: string; text: string };
export type Challenge = Prompt & { emoji: string };

const challenge = (id: string, emoji: string, text: string): Challenge => ({ id, emoji, text });

export const CHALLENGES: Challenge[] = [
  challenge("six-sec", "💋", "Share a six-second kiss before one of you leaves or goes to sleep."),
  challenge("three-thanks", "🙏", "Tell each other three specific things you're grateful for today."),
  challenge("photo-memory", "🖼️", "Send a favourite old photo of you two and say why you love it."),
  challenge("phone-free", "📵", "Eat one meal together with both phones out of reach."),
  challenge("slow-dance", "💃", "Play one song and slow dance, kitchen floors welcome."),
  challenge("walk", "🌆", "Take a 15-minute walk together with no destination."),
  challenge("tiny-help", "🧺", "Quietly take one chore off your partner's plate."),
  challenge("compliment", "✨", "Give a compliment about something other than looks."),
  challenge("hug-20", "🤗", "Hug for twenty full seconds without talking."),
  challenge("voice-note", "🎙️", "Leave a voice message saying what you miss when you're apart."),
  challenge("song-swap", "🎧", "Swap one song that reminds you of each other."),
  challenge("make-drink", "☕", "Make your partner a drink exactly how they like it."),
  challenge("first-date", "🕰️", "Retell your first date, each from your own point of view."),
  challenge("note-hide", "📝", "Hide a handwritten note where they'll find it."),
  challenge("no-complain", "🌤️", "Go the whole evening swapping complaints for one good thing."),
  challenge("cook-together", "🍳", "Cook or assemble one thing together."),
  challenge("ask-day", "💬", "Ask about their day and ask two follow-up questions before sharing yours."),
  challenge("massage", "💆", "Offer a five-minute shoulder, hand or foot massage."),
  challenge("future", "🗺️", "Each name one thing you want to do together in the next year."),
  challenge("childhood", "🧸", "Share a childhood story your partner hasn't heard."),
  challenge("laugh", "😂", "Send or show something that is sure to make them laugh."),
  challenge("stargaze", "🌙", "Step outside together and look at the sky for five minutes."),
  challenge("teach", "🎓", "Teach each other something small in under five minutes."),
  challenge("eye-gaze", "👀", "Hold eye contact for one minute. Giggling is allowed."),
  challenge("breakfast", "🥐", "Surprise them with a small breakfast or snack."),
  challenge("proud", "🏅", "Tell your partner one thing you're proud of them for."),
  challenge("drawing", "🎨", "Draw each other in three minutes and reveal at the same time."),
  challenge("playlist", "🎶", "Add three songs each to a shared playlist."),
  challenge("tidy-duo", "🧹", "Set a ten-minute timer and tidy one space together."),
  challenge("apology", "🕊️", "Clear one small lingering thing, gently and without blame."),
  challenge("bedtime", "🛏️", "Go to bed at the same time and chat in the dark."),
  challenge("memory-top", "🌟", "Each pick your favourite moment from the past month."),
  challenge("recipe", "📖", "Choose a new recipe to try together this week."),
  challenge("hand-hold", "🤝", "Hold hands the next time you're side by side."),
  challenge("yes-hour", "🎟️", "Say yes to one small, reasonable request from your partner."),
  challenge("stretch", "🧘", "Do five minutes of stretching together."),
  challenge("gratitude-self", "🪞", "Share something you like about who you are with them."),
  challenge("treat", "🍫", "Bring home or order a tiny treat they love."),
  challenge("game", "🃏", "Play one quick game: cards, trivia or rock paper scissors."),
  challenge("goodmorning", "🌅", "Send a good morning message that's more than two words."),
  challenge("support-ask", "🫶", "Ask: “What would make this week easier for you?” Then do one part of it."),
  challenge("dream-trip", "✈️", "Plan an imaginary weekend away in ten minutes."),
  challenge("film-pick", "🍿", "Let your partner pick what you watch, no vetoes."),
  challenge("photo-today", "📸", "Take a new photo together, silly face optional."),
];

const q = (id: string, text: string): Prompt => ({ id, text });

export const QUESTIONS: Prompt[] = [
  q("q01", "What small thing did I do recently that made you feel loved?"),
  q("q02", "What is your favourite memory of us so far?"),
  q("q03", "What did you want to be when you were little?"),
  q("q04", "What does a perfect lazy day look like for you?"),
  q("q05", "Which song instantly lifts your mood?"),
  q("q06", "What is something you're quietly proud of?"),
  q("q07", "Where would you go tomorrow if money didn't matter?"),
  q("q08", "What food feels most like comfort to you?"),
  q("q09", "When do you feel closest to me?"),
  q("q10", "What is a habit of mine you secretly adore?"),
  q("q11", "What is something you've been worrying about lately?"),
  q("q12", "What was your first impression of me?"),
  q("q13", "What skill would you love to have overnight?"),
  q("q14", "What's a tradition you'd like us to start?"),
  q("q15", "What makes you feel most supported on a bad day?"),
  q("q16", "Which family memory do you return to most?"),
  q("q17", "What would our dream home have that others don't?"),
  q("q18", "What are you looking forward to right now?"),
  q("q19", "What's the best advice you've ever been given?"),
  q("q20", "What is something you want to try but feel nervous about?"),
  q("q21", "Which film or show could you rewatch forever?"),
  q("q22", "What did your younger self get completely wrong?"),
  q("q23", "How do you like to be cheered up?"),
  q("q24", "What is one thing you want more of in our week?"),
  q("q25", "Who has shaped you the most, and how?"),
  q("q26", "What's your favourite way to spend a morning?"),
  q("q27", "What do you think we're really good at as a couple?"),
  q("q28", "What is a place that feels like peace to you?"),
  q("q29", "What was the last thing that made you laugh really hard?"),
  q("q30", "What does feeling respected look like to you?"),
  q("q31", "What would you name a boat, a café or a cat?"),
  q("q32", "What's a fear you've outgrown?"),
  q("q33", "What gift have you never forgotten?"),
  q("q34", "Which season feels most like you, and why?"),
  q("q35", "What do you wish people asked you about more?"),
  q("q36", "What's something about your work or studies I might not understand?"),
  q("q37", "What smell takes you straight back somewhere?"),
  q("q38", "What would you like us to be doing in five years?"),
  q("q39", "What helps you calm down after an argument?"),
  q("q40", "What is the bravest thing you've done?"),
  q("q41", "What's a tiny luxury that makes your day?"),
  q("q42", "When did you first know you really liked me?"),
  q("q43", "What would you cook to impress me?"),
  q("q44", "What boundary matters most to you?"),
  q("q45", "What's a hobby you miss?"),
  q("q46", "How do you most like to show affection?"),
  q("q47", "What is your ideal birthday?"),
  q("q48", "What's something you've changed your mind about?"),
  q("q49", "What part of your day do you wish I could see?"),
  q("q50", "Which of our inside jokes is the best one?"),
  q("q51", "What does home mean to you?"),
  q("q52", "What's on your bucket list for this year?"),
  q("q53", "What compliment stays with you?"),
  q("q54", "What drains your energy fastest?"),
  q("q55", "What gives you energy back?"),
  q("q56", "If we had a free week with no plans, what would you do first?"),
  q("q57", "What is something you'd love me to teach you?"),
  q("q58", "What was your favourite thing about growing up?"),
  q("q59", "What's one way I can make tomorrow better for you?"),
  q("q60", "What are you most grateful for about us?"),
  q("q61", "What would the title of this chapter of our life be?"),
  q("q62", "Which photo of us is your favourite, and why?"),
  q("q63", "What do you want to remember about this month?"),
  q("q64", "What's a question you've wanted to ask me?"),
];

export type QuizQuestion = { prompt: string; options: [string, string, string, string] };
export type Quiz = { id: string; title: string; emoji: string; blurb: string; tint: string; questions: QuizQuestion[] };

const ask = (prompt: string, ...options: QuizQuestion["options"]): QuizQuestion => ({ prompt, options });

export const QUIZZES: Quiz[] = [
  {
    id: "love-style", title: "Love styles", emoji: "💞", blurb: "How affection lands best.", tint: "bg-peach",
    questions: [
      ask("The sweetest surprise", "A heartfelt note", "A long hug", "A chore already done", "A thoughtful gift"),
      ask("After a hard day, the best welcome", "Kind words", "Cuddles", "Dinner sorted", "Undivided attention"),
      ask("Missing each other is eased by", "A long call", "Sweet texts", "A parcel in the post", "Planning the next visit"),
      ask("What stings the most", "Harsh words", "Distance in touch", "Broken promises", "Being half listened to"),
      ask("An anniversary should feature", "Speeches or letters", "Closeness all evening", "A planned-out day", "A meaningful keepsake"),
      ask("A quiet way of saying “I love you”", "“I'm proud of you”", "A hand squeeze", "Filling up the water bottle", "Bringing a favourite snack"),
    ],
  },
  {
    id: "weekend", title: "Dream weekend", emoji: "🌤️", blurb: "Your ideal two days off.", tint: "bg-mint",
    questions: [
      ask("Saturday morning", "Sleep in", "Brunch out", "Early adventure", "Slow coffee at home"),
      ask("The afternoon activity", "Nature walk", "Markets and shops", "Gaming or reading", "Museum or gallery"),
      ask("Saturday night", "Dinner out", "Film on the sofa", "Friends over", "Live music"),
      ask("The weekend snack", "Something sweet", "Something salty", "Fresh fruit", "A proper cooked treat"),
      ask("Sunday mood", "Productive reset", "Total laziness", "Family time", "A mini road trip"),
      ask("The thing to skip", "Crowds", "Alarms", "Errands", "Screens"),
      ask("Perfect weekend weather", "Bright sun", "Rainy and cosy", "Crisp and cool", "Warm breeze"),
    ],
  },
  {
    id: "stress", title: "Rough days", emoji: "🫶", blurb: "How to show up when it's hard.", tint: "bg-lilac",
    questions: [
      ask("First instinct when stressed", "Talk it out", "Go quiet", "Keep busy", "Sleep on it"),
      ask("The most helpful response", "Just listen", "Offer solutions", "Distract me", "Give me space"),
      ask("The comfort pick", "Warm drink", "Favourite food", "Hot shower or bath", "Fresh air"),
      ask("The biggest stress trigger", "Too much to do", "Conflict", "Uncertainty", "Being tired or hungry"),
      ask("When annoyed, it shows as", "Short replies", "Sighing", "Cleaning furiously", "Saying it outright"),
      ask("After a disagreement", "Resolve it now", "Cool off first", "A hug before words", "Write it down"),
    ],
  },
  {
    id: "favourites", title: "Favourites", emoji: "⭐", blurb: "How well do you know the little things?", tint: "bg-sun",
    questions: [
      ask("Go-to takeaway", "Pizza", "Sushi", "Curry", "Burgers"),
      ask("Film genre", "Comedy", "Thriller", "Romance", "Sci-fi or fantasy"),
      ask("Drink of choice", "Coffee", "Tea", "Juice or soda", "Water, honestly"),
      ask("Holiday style", "Beach", "City", "Mountains", "Countryside"),
      ask("Favourite season", "Spring", "Summer", "Autumn", "Winter"),
      ask("Pet dream", "Dog", "Cat", "Something small", "No pets"),
      ask("Time of day at their best", "Early morning", "Midday", "Evening", "Late night"),
    ],
  },
  {
    id: "future", title: "Someday", emoji: "🔭", blurb: "Hopes and plans for later.", tint: "bg-peach",
    questions: [
      ask("Where to live", "Big city", "Quiet suburb", "By the sea", "Out in the country"),
      ask("A windfall goes on", "Travel", "A home", "Savings", "A passion project"),
      ask("The big trip", "Japan", "Italy", "Safari", "Northern lights"),
      ask("Work in ten years", "Leading something", "Running my own thing", "Calm and steady", "Something totally new"),
      ask("A skill to learn together", "A language", "Cooking", "Dancing", "Building things"),
      ask("Old age looks like", "Gardening", "Still travelling", "Surrounded by family", "Books and long lunches"),
    ],
  },
];

export const getQuiz = (id: string) => QUIZZES.find((x) => x.id === id);

export const DATE_CATEGORIES = [
  { value: "home", label: "At home" },
  { value: "out", label: "Out" },
  { value: "adventure", label: "Adventure" },
] as const;
export type DateCategory = (typeof DATE_CATEGORIES)[number]["value"];
export type DateIdea = { title: string; emoji: string };

export const DATE_IDEAS: Record<DateCategory, DateIdea[]> = {
  home: [
    { title: "Blanket fort film night", emoji: "🏕️" },
    { title: "Cook a new cuisine", emoji: "🍜" },
    { title: "Board game duel", emoji: "🎲" },
    { title: "Home spa evening", emoji: "🛁" },
    { title: "Indoor picnic", emoji: "🧺" },
    { title: "Paint and sip", emoji: "🎨" },
    { title: "Bake-off for two", emoji: "🧁" },
    { title: "Memory lane photo night", emoji: "📷" },
  ],
  out: [
    { title: "Dinner somewhere new", emoji: "🍝" },
    { title: "Dessert crawl", emoji: "🍨" },
    { title: "Bookshop swap picks", emoji: "📚" },
    { title: "Live music night", emoji: "🎷" },
    { title: "Cinema date", emoji: "🍿" },
    { title: "Museum wander", emoji: "🖼️" },
    { title: "Market breakfast", emoji: "🥐" },
    { title: "Bowling or arcade", emoji: "🎳" },
  ],
  adventure: [
    { title: "Sunrise or sunset hunt", emoji: "🌅" },
    { title: "Hike a new trail", emoji: "🥾" },
    { title: "Bike ride and snacks", emoji: "🚲" },
    { title: "Day trip by train", emoji: "🚆" },
    { title: "Stargazing drive", emoji: "🌌" },
    { title: "Try a climbing wall", emoji: "🧗" },
    { title: "Tourists in your own town", emoji: "🗺️" },
    { title: "Water day: swim or paddle", emoji: "🛶" },
  ],
};

export const ideaEmoji = (title: string) => Object.values(DATE_IDEAS).flat().find((i) => i.title === title)?.emoji ?? "💘";

export const APPRECIATION_STARTERS = ["Thank you for ", "I loved it when you ", "I'm proud of you for ", "You make me feel "];
