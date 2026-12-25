/**
 * PQNK Farmers Training (added 2026-11-27, author: "Farmers Training" as its own section, "a much more powerful tool as in it I
 * talk in farmers language"). Each session is one of Asif Sharif's Urdu training videos with an English transcript that he has
 * reviewed. The transcript is edited for reading (repeats removed, plain international English) without changing the meaning.
 * Visitors use the site's Translate button for their own language, and Read Aloud to listen.
 *
 * To add a session: transcribe, write the English draft for the author's review (PQNK_Claude_Work/Claude tools/farmers_training),
 * apply his corrections, then add an entry here. Time marks are "mm:ss" from the start of the video.
 */

export type TrainingSection = {
  /** "mm:ss" from the start of the video; clicking it plays the video from there. */
  time: string;
  heading: string;
  paragraphs: string[];
  /** Optional table shown after the paragraphs (real text, so it can be translated and read aloud). */
  table?: {
    caption: string;
    headers: string[];
    rows: string[][];
    /** Picture columns shown after the first column, one picture per row (null where there is none). */
    pictures?: { header: string; alt: string; srcs: (string | null)[] }[];
  };
};

export type TrainingSession = {
  slug: string;
  /** The author's session number, e.g. "6.4". */
  number: string;
  /**
   * Field training films (added 2026-12-25): filmed on a farm with a guest trainer, for every hands-on farmer. They are listed in
   * their own group, are called "Field Training 1" and so on, and carry their own byline instead of the author's.
   */
  field?: { byline: string; language: string };
  title: string;
  summary: string;
  videoId: string;
  channelName: string;
  channelUrl: string;
  /** Video length, "mm:ss". */
  duration: string;
  /** Date the transcript was published on pedaver.com. */
  publishedDate: string;
  sections: TrainingSection[];
  related: { label: string; href: string }[];
};

export function timeToSeconds(time: string): number {
  return time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

export const trainingSessions: TrainingSession[] = [
  {
    slug: "6-4-soil-moisture-management",
    number: "6.4",
    title: "Soil Moisture Management: Growing Crops with 80 Percent Less Water",
    summary:
      "Asif Sharif moves from soil to water. He explains the ways water is given to crops and why each one suits only certain sites, how the hardpan stops water and starves the groundwater, why water is above all a carrier of nutrients, what decides how much water a plant really needs, and why PQNK keeps the soil moist instead of irrigating by turn. For wheat, this means about 220 litres of water for each kilogram of grain instead of about 1,175 litres.",
    videoId: "jYGf84YbhFU",
    channelName: "Indus PQNK Farm",
    channelUrl: "https://www.youtube.com/@IndusPQNKFarm",
    duration: "31:21",
    publishedDate: "2026-11-27",
    sections: [
      {
        time: "00:00",
        heading: "From soil to water",
        paragraphs: [
          "Now we move from soil to water. Water is a precious resource, and most scientists agree that life itself began in water. The study I began with, of algae, also starts in water. There may have been animals in the water before them, but the land plants that followed grew out of algae, with the mycorrhizal fungus as their partner, and that partnership has continued ever since.",
          "Understanding water is very important, so I will explain it in detail. You have seen the soil. Now comes water.",
        ],
      },
      {
        time: "01:11",
        heading: "The ways we give water to crops",
        paragraphs: [
          "First, the ways we give water. The first is flood irrigation: we build bunds around the field, let water in from the watercourse, and drown the whole field, just as a river in flood does. Then there is border irrigation, where bunds trap the water in strips. Then furrow irrigation, with ridges and furrows, the way potatoes are planted. And then there is bed irrigation, which we started in 2008.",
          "All four are gravity flow systems: the water flows from a higher place to a lower one.",
        ],
      },
      {
        time: "02:24",
        heading: "Level only where the furrow runs",
        paragraphs: [
          "There is one more thing we can do with furrows. Instead of disturbing the whole field to level it, why not level only the strip where the furrow will run? Zero-level or laser-level just the furrow and leave the rest of the soil alone, so the topsoil is not disturbed. This works even where one end of the field is a foot higher than the other. If the difference is greater than that, make the higher part a separate field.",
        ],
      },
      {
        time: "03:23",
        heading: "Sprinkler, drip and sub-surface: the pressurised systems",
        paragraphs: [
          "First there is natural rain, and sprinklers copy it. Then there is drip irrigation, and sub-surface irrigation, where a small trench about 9 to 10 inches (23 to 25 cm) deep is dug and a porous pipe is buried in it. The pipe is full of tiny pores, and water slowly seeps out of them.",
          "All of these are pressurised systems: they need a pump to build the pressure. Sprinklers came in many kinds, first the centre pivot, then the lateral move, then small sprinklers.",
          "They were developed after the gravity systems for two or three main reasons. One was land that cannot be levelled. Such land depended on rain, and in years when the rain failed, the crop suffered badly. So people found a way to make rain artificially, so that in a drought or other extreme they could water the crop at least once. Sprinklers were made, above all, for rolling land.",
          "They bring many problems. The cost is very high. They need maintenance, and trained, skilled staff to run them. And they use a great deal of energy: you lift the water from below, then push it out again under pressure. The motor that builds the pressure is often twice the size of the pump motor, so the pumping cost can rise threefold.",
          "The spray makes droplets of different sizes, depending on the nozzle and the pressure. Some are very fine, some very coarse, and some in between. The finest stay in the air and blow away; they never reach the ground. The coarse and the middle-sized ones fall, and then it depends on the crop below. On a delicate crop, the coarse droplets punch holes in the leaves and damage them.",
          "So these are the different irrigation systems, and each one suits only certain sites.",
        ],
      },
      {
        time: "06:58",
        heading: "Drip is not for every farm",
        paragraphs: [
          "We have formed a habit: as soon as a few farmers start something, it is drip, drip, drip everywhere. Subsidies are offered, but much of their benefit can end up with the suppliers, and the farmer may pay more than the market price for the system. Farmers were tempted, and drip was installed. Yet running drip is not easy, and it brings many problems besides those of supply. Whenever you change to drip, the production system changes, and so do the soil and the root system. I will explain this further on.",
        ],
      },
      {
        time: "08:07",
        heading: "What PQNK relies on: rain, dew and humidity",
        paragraphs: [
          "What we rely on is this: we hold the rainwater in the field, one way or another. If the rain falls short, dew and the humidity in the air make up the gap. We have had great success in growing good crops without irrigation, and by irrigation I mean any method of applying water.",
          "We need this for rainfed land. As was said earlier today, we also need it for saline and sodic soils, and wherever water is the main problem. For that we must understand the system, start on a small scale, and build from there.",
        ],
      },
      {
        time: "09:18",
        heading: "How water moves in soil, and the hardpan",
        paragraphs: [
          "The slide shows how water moves through soil over time. Through large particles it moves faster, through small particles more slowly. Follow the blue lines and you can see how water moves through very fine particles and through coarse ones.",
          "We often talk about the hardpan, and this picture explains it well. We keep working the top four, five or six inches of soil with a cultivator or a harrow, and the cultivator's action keeps hardening the soil underneath. First, the tractor's air-filled tyres compact the soil heavily. Then comes the spring-tine cultivator: it is as if you trample the ground with your feet and then start digging. The soil below becomes hard, and this cultivator is the main cause of the hardpan. Below the hardpan the soil is soft again. The hardpan usually starts at six or seven inches and goes down to fifteen or even eighteen inches.",
          "In that layer, no water goes down and no air stays. The water stays on top, so the soil can absorb water only in the layer above it. Second, anaerobic bacteria, nematodes and other organisms that harm plants develop there. Third, the aquifer below, our groundwater, is not recharged. We keep pumping water out, but for how many more years can we do that? We have taken the water table from 20 feet down to 200 feet, and in some places further. Who will recharge it? That water built up over hundreds of thousands of years, and the system we have made does not recharge it, because the water cannot pass the hardpan. So the water table keeps falling. In some areas it has dropped to 1,200 feet. This whole system needs to be corrected.",
        ],
      },
      {
        time: "12:05",
        heading: "Water is a pickup truck",
        paragraphs: [
          "Fix this slide in your mind. It will serve you well.",
          "A plant's roots are of two kinds. The first are the root hairs, very fine roots that draw water in by capillary action. The second are the thick roots, which anchor the plant and keep it standing.",
          "Water rises by capillary action, and its evaporation from the leaves creates a suction that pulls more water up. This water carries minerals with it. Water is a pickup truck, a delivery van: it dissolves the minerals in the soil, carries them up, and evaporates from the leaves, while the minerals stay in the plant. The plant combines them with carbon dioxide and makes its food.",
          "Carrying nutrients is the major use of water in a plant. Its second use is to keep the plant cool, as I will explain, and its minor uses are to supply hydrogen and to keep the plant's cells firm. But above all, water is a carrier.",
          "It is like the blood in our body. The body does not eat or use up its blood. The blood takes nourishment from the stomach and oxygen from the lungs, delivers them to every cell, and goes round again to be refreshed. Water moves in the same way: rain falls, plants use it, the rest rises, and it rains again. Allah Almighty has made this a circle, just like the circulation of blood in our body.",
          "Every drop of water that is not absorbed by a fine root and does not rise through the plant is useless, and it does us harm. Too much water also dilutes the soil solution.",
        ],
      },
      {
        time: "14:57",
        heading: "Give the plant pure milk, not watered-down lassi",
        paragraphs: [
          "Take the glass of water that rises through the leaves. You cannot make it bigger. The canopy decides its size, as I will explain, and the plant will drink only that much. Think of it as one glass. You can fill it with thin lassi (a yoghurt drink diluted with water), with half milk and half water, or with pure milk. The richer the drink, the more nutrients and minerals the plant takes up, and the healthier, greener and more vigorous it becomes.",
          "So the water a crop needs is equal to its transpiration. The water that rises through the leaves is the plant's whole requirement. All other water is wasted; it only causes trouble and does damage.",
          "Under our present system of flood irrigation, 90 percent of the water or more is of no use to us. Hardly 5 percent, and I am being generous, is used by the plant. If there is no hardpan, perhaps 4 or 5 percent seeps down. That is how water is shared out today.",
        ],
      },
      {
        time: "16:29",
        heading: "What decides how much water a plant needs",
        paragraphs: [
          "Which factors decide how much water a plant needs? First, the size of its canopy: the leaf area of the whole plant. If there are a thousand plants and each has one square inch of leaf, the crop has a thousand square inches of leaf, and the water rises from that surface. The bigger the canopy, the more water it needs. Leaf size and leaf thickness play a part too.",
          "Then come the outside factors. How much moisture is in the air? In a rainy region during the monsoon, the air is so humid that water hardly evaporates. Hang washed clothes outside, and they will not dry in four days. So evaporation falls very low in the monsoon.",
          "Then temperature. Less water evaporates at 20 degrees Celsius than at 30, and much more at 40. Water is doing two jobs here: it carries minerals up, and it keeps the plant cool. When we go out in the summer sun, we sweat, and sweat cools the body. It is a law of nature that whenever a liquid turns into a gas, it cools its surroundings. Every air conditioner and every fridge works on this law: a gas is condensed, then allowed to evaporate, and a fan carries the cooling into your room or your fridge. The plant does the same. In great heat it evaporates more water to cool and protect itself.",
          "Then the speed of the wind. The faster the wind blows, the more water it carries away.",
          "These four factors decide how much water will rise through the plant. In a greenhouse the conditions are controlled, like this air-conditioned room. In the open field, humidity, temperature and wind decide the water uptake, and we cannot control them.",
        ],
      },
      {
        time: "19:40",
        heading: "Smaller leaves mean a smaller yield",
        paragraphs: [
          "Many people play a trick here: \"We have bred a drought-resistant variety.\" Its canopy is reduced, so less water moves through it. But water is the pickup truck. Make the truck smaller, and less goes up: the nutrition falls, and so does the yield. It makes no sense. If we cut the water uptake by reducing the leaves, the yield will show it.",
        ],
      },
      {
        time: "20:29",
        heading: "Allah designed every leaf for its place",
        paragraphs: [
          "Now see what Allah Almighty has done. He gave every plant its own size, and its own leaf size, shape and number, so that it performs best in its own environment. The leaves were designed for the best transpiration.",
          "Look at the rice plant on the left of the slide. If rice needed a lot of water, why would Allah make its leaf narrow? The leaf is narrow because rice does not need much water. Look at the leaves of plants where rain is low or water is scarce: they are narrow, like the leaf of the date palm. Desert plants have narrow leaves, and you will hardly find a broad-leaved plant there. But their leaves are thicker, so they can hold water inside for longer. The rice leaf is narrow and thin as well, which tells us that rice needs the least water of all.",
          "And rice is grown when the humidity is very high. The rice crop comes in the monsoon, when the humidity is above 80 percent, so very little transpiration takes place. On top of that, its leaf is small. What would it need so much water for?",
          "The basic lesson is this: Allah designed each plant for its needs and its conditions, and matched the width, thickness, number and size of its leaves to them.",
        ],
      },
      {
        time: "22:43",
        heading: "Stop irrigating by turn: manage the soil moisture",
        paragraphs: [
          "We all think constantly about irrigation, about how to apply the water. We asked ourselves what this whole cycle is for. All we need is to keep the soil moist; we need no water beyond that. If we can keep the moisture in the soil some other way, why irrigate at all?",
          "When we began studying this, there was flood irrigation. Then came furrow irrigation, which I introduced in the early seventies. Then came sprinkler and drip, a new fashion driven by subsidies, without anyone thinking through what they meant. Drip was sent even to canal-irrigated areas, to field crops and to orchards. Farmers were persuaded and given drip. Six months or a year later the pipes are rotting, the tractor has run over them, and they no longer work in the field. Then, in 2008, we brought in the raised bed irrigation system, and it is working.",
          "Our system is periodic: water every week or every fifteen days, by turn (in Pakistan, warabandi). Nobody looks at whether the crop or the soil is asking for water. The water simply comes every week and drowns everything. We must put this periodic irrigation out of our minds; it is not a system. All we have to do is check the moisture in the soil and not let it fall. Keep the soil at the 30/70 balance: about 30 percent of the pore space holding water and 70 percent holding air. The closer you keep to it, the healthier the plant stays, with no excess water, and the microbes and the rest of the soil life stay healthy too.",
          "So we brought a new regime, a new theory, a new philosophy: the Soil Moisture Management system. We do not irrigate. We see that the soil keeps its 30/70 balance, and when the moisture drops, we give a light flow of water to restore it. That may be needed after two months, or after ten days. And when mulch covers the soil, very little is lost to evaporation.",
          "(Once PQNK beds have matured, they need no irrigation at all where rainfall is 16 inches (400 mm) a year or more. These light flows are for the transition years.)",
        ],
      },
      {
        time: "25:44",
        heading: "Wheat: 220 litres instead of 1,175",
        paragraphs: [
          "When we worked out the actual water requirement of each crop, its transpiration, we put all the data in this table. Normally we give wheat 16 acre-inches of water, which is about 1,645 cubic metres, or about 1.6 million litres. With a yield of 1,400 kg per acre, that is 1,175 litres of water for each kilogram of wheat.",
          "Under our system it falls to 220 litres for each kilogram: only 19 percent of the water. We save 81 percent.",
          "It is the same with other crops. People say sugarcane uses the most water. Grown the right way, sugarcane uses the least water of all for each kilogram it produces.",
          "(The full table for every crop is in KP-052 and in Chapter 52 of the PQNK book; see Related on pedaver.com below. For sugarcane it is 206 litres per kilogram conventionally and 26 on PQNK. The number of light irrigations is not given, because it varies with the soil and the field conditions.)",
        ],
      },
      {
        time: "27:55",
        heading: "The root tip is a filter",
        paragraphs: [
          "At the root tip, where the root begins, Allah has placed a filter. If there is too much salt in the water, the root removes it by filtration, by reverse osmosis, and takes up water only at the concentration the plant needs. But if the salts are beyond its capacity, if the TDS (total dissolved solids) is too high, the water stops going in. The root cap does not let water of that strength in, the plant cannot take up water, and it goes into decline.",
          "This is a natural system. If the root could not control what it takes in, the plant would build up too high a concentration of minerals. Water uptake depends on the strength of the mineral solution in the water, on the plant's structure, and on the conditions around it.",
        ],
      },
    ],
    related: [
      { label: "KP-148: Soil Moisture Management in PQNK Organic Farming: The 30/70 Rule", href: "/papers/soil-moisture-management-in-pqnk-organic-farming/" },
      { label: "KP-216: How Much Water Does One Irrigation Use?", href: "/papers/how-much-water-does-one-irrigation-use/" },
      { label: "KP-052: Creating On-Farm \"Micro-Water Cycles\" (the full crop water table)", href: "/papers/creating-on-farm-micro-water-cycles/" },
      { label: "PQNK Book, Chapter 52: The Sugar Industry (the same table)", href: "/books/natural-ecosystem-science/the-sugar-industry/" },
      { label: "KP-231: Why a Plant Needs Water", href: "/papers/why-a-plant-needs-water/" },
      { label: "KP-217: The PQNK Water System: Receive, Retain, Use", href: "/papers/the-pqnk-water-system/" },
    ],
  },
  {
    slug: "field-training-1-hitching-gears-and-engine-speed",
    number: "1",
    field: {
      byline: "Field training at Maxim Farm, Haroonabad, 14 December 2026. Trainer: Nawazish. Host: Zafar.",
      language: "Urdu and Punjabi",
    },
    title: "Hitching the Implement, Gears and Engine Speed",
    summary:
      "For every farmer who drives their own tractor or manages those who do. The trainer shows the right order for attaching an implement, how to level it, how to choose the gear by the condition of the soil, why the engine should run at its rated speed on hard ground, and two habits that protect the tractor: fix the hand throttle in the field, and never rest a foot on the clutch.",
    videoId: "-AoN9o8eb1g",
    channelName: "Asif Sharif",
    channelUrl: "https://www.youtube.com/@aasifsharif",
    duration: "7:46",
    publishedDate: "2026-12-25",
    sections: [
      {
        time: "00:04",
        heading: "Why we are here today",
        paragraphs: [
          "Zafar (host): We asked Nawazish Sahib to come specially from Karachi, and this will not happen every day. So whatever questions you have, ask them today. Listen to what is being explained, understand it, and then ask.",
          "For now, set aside the way you have been doing things. Even if you already know how to run the machines and drive the tractor, keep that knowledge to yourself today and learn from our guest. If you cannot hear or see, raise your hand and come forward, so that everyone understands how to operate the machinery, how to drive the tractor and what each function does.",
        ],
      },
      {
        time: "00:56",
        heading: "Attach the left side first",
        paragraphs: [
          "Nawazish (trainer): In the name of Allah, the Most Gracious, the Most Merciful. Drivers and supervisors, please come forward. First, tell me how you attach an implement. Which link do you put on first?",
          "(One answer is the lower link, without saying which side.) That is not complete. First put on the left lower link. Then put on the right one, because the right side has the levelling box. With the levelling box you can raise or lower that side until the pin slides in easily.",
          "If you put the right side on first, you lose this help. So remember the order: the left link, then the right link with the levelling box, and last of all the top link.",
        ],
      },
      {
        time: "01:49",
        heading: "Level it on flat ground",
        paragraphs: [
          "Now take the tractor to a flat place and lower the implement. Step back and look at it. Is one side low and the other high? Level it, so that it is balanced on both sides.",
          "Then look at the tines. All of them should touch the ground. When they all touch, tighten the top link. The tip of the tines should be tilted slightly forward.",
          "Run it a short distance, look again, and then start work.",
          "If the implement is not level, the tractor has to pull harder, it burns more diesel, and it will not run straight.",
          "(PQNK does not plough. The same order of hitching and levelling applies to every tractor-mounted implement, including the PQNK bed maker, mulcher and planters.)",
          "(Explanation by Asif Sharif: it is the tip of the tine, on the subsoiler especially, that must be tilted forward, not the top of the implement, where the top link is fixed. The table shows the effect of the tine angle. Draft is the pull the tractor needs.)",
        ],
        table: {
          caption: "Effect of Tine Angle",
          headers: ["Tine Angle", "Typical Draft", "Soil Fracture Pattern", "Comments"],
          rows: [
            ["90° (Vertical)", "Very high", "Big clods, narrow crack", "Cuts downward, less lifting force; acts like a knife. Soil lifts abruptly, increasing resistance."],
            ["60° (Forward Inclined)", "Moderate", "Fine cracking, wider shatter zone", "Lifts and fractures soil gradually, reducing draft and producing better tilth."],
            ["Less than 45° (Too Flat)", "Low initially", "Incomplete subsoil lift", "May fail to break hardpan effectively; just slips under it."],
          ],
        },
      },
      {
        time: "02:50",
        heading: "Choose the gear by the soil",
        paragraphs: [
          "Now you are in the field. Which gear do you use? (Answer: first high.)",
          "If the soil is soft, you can also use second high. Watch the condition: if the tractor pulls well in second high, why drive in first? In second you cover more ground, the work finishes sooner and you save diesel.",
          "But when the soil is hard, you use first high, and when it is soft, you still use first high. Why? The tractor has eight gears, four high and four low. If one gear were enough for everything, the makers would have given you only two, one high and one low.",
          "So look at the soil. If it is hard, you may need the fourth or the third low gear. Change the gear to suit the condition of the soil. If the tractor pulls well in second, stay in second. If it does not, come back to first.",
        ],
      },
      {
        time: "04:12",
        heading: "Watch the engine speed",
        paragraphs: [
          "There is a large meter on the tractor. Let me show you. What engine speed do you work at? (Answers: 1,500, 1,400, 1,300 revolutions per minute.) Why 1,300?",
          "If you set the speed at 1,500, it should stay at 1,500. It should not fall to 1,400 under load. On hard soil, keep the engine at 1,800.",
          "This is an 85 horsepower tractor. The engine gives its full 85 horsepower only at 1,800 revolutions per minute. If you run it slower, you no longer have 85 horsepower; the power falls.",
          "So where the soil is hard and you need all the power, run at 1,800. Where it is soft, 1,500 will do. Do not work at 1,300, because then the load falls on the engine.",
        ],
      },
      {
        time: "05:49",
        heading: "Fix the hand throttle in the field",
        paragraphs: [
          "Which throttle do you use in the field, the hand or the foot? When you are working with an implement, do not use the foot throttle at all. Set the speed with the hand throttle and leave it fixed.",
          "The field is rough and the tractor jerks. With each jerk your foot moves, and the engine speed goes up and down.",
          "The rule is this: on the road, for example with a trolley, use the foot throttle. In the field, set the engine speed by hand, fix it, and then drive.",
        ],
      },
      {
        time: "06:38",
        heading: "Never rest your foot on the clutch",
        paragraphs: [
          "And never keep your foot resting on the clutch pedal. If your foot is there, the pedal is partly pressed. With every jerk the clutch opens and closes, opens and closes. The clutch fingers break, and the back of the engine takes the shocks. Then the clutch plate wears out. Never do this.",
        ],
      },
      {
        time: "07:11",
        heading: "Other implements, and a practical test",
        paragraphs: [
          "What else do you use the tractor for? (Answers include the trolley, the front fork lift and the ridger.)",
          "Good. Now attach the implement and show me, and we will adjust it together.",
        ],
      },
    ],
    related: [
      { label: "PQNK Machines", href: "/machines/" },
      { label: "KP-104: The Farm You Only Have to Build Once", href: "/papers/farm-design-and-conversion-to-pqnk/" },
      { label: "KP-187: Production Architecture: Engineering the Farm So the Living System Never Has to Be Rebuilt", href: "/papers/production-architecture-engineering-the-farm/" },
    ],
  },
  {
    slug: "field-training-2-tractor-driving-and-maintenance",
    number: "2",
    field: {
      byline: "Field training at Maxim Farm, Haroonabad, 14 December 2026. Trainer: Nawazish.",
      language: "Urdu and Punjabi",
    },
    title: "Tractor Driving and Maintenance",
    summary:
      "The daily care that saves a tractor: when to change the engine oil, how to keep dust out of the engine, why the fuel tank should be filled in the evening, and how to let water out of the diesel. Then the top link and the lift, how to turn at the end of the field, and the right engine speed for machines driven by the PTO, the power take-off shaft at the back of the tractor.",
    videoId: "-eexdY0QDAA",
    channelName: "Asif Sharif",
    channelUrl: "https://www.youtube.com/@aasifsharif",
    duration: "10:41",
    publishedDate: "2026-12-25",
    sections: [
      {
        time: "00:04",
        heading: "Change the engine oil on time",
        paragraphs: [
          "Nawazish (trainer): Note one thing. When do you change the engine oil? (Answer: after 100 hours.) A good oil can last 200 hours, but with the oil we get in Pakistan, change it after 100 hours.",
          "Which oil do you use? (One answer is number 50.) People do use it, and the tractor will run, but the engine needs number 40. Ask the shopkeeper for number 40 diesel engine oil.",
        ],
      },
      {
        time: "00:59",
        heading: "Keep dust out of the engine",
        paragraphs: [
          "How do you clean the air cleaner? (Answer: we wash it with diesel, shake it out, clean the mesh and put it back.) And how often? (Answer: when we service the tractor, and twice if there is a lot of dust.)",
          "Here there is a great deal of dust. The pre-cleaner on top must be cleaned every day. The oil in the air cleaner must be changed every week, because you work in dust.",
          "That oil is what catches the soil. When there is too much dust, a time comes when the oil can hold no more, and then the dust goes into the engine. So change this oil every week. Do not wait until you change the engine oil.",
          "And every day, open the glass bowl on top, throw out the soil that has collected, and clean it.",
        ],
      },
      {
        time: "02:19",
        heading: "Fill the tank in the evening",
        paragraphs: [
          "The next thing is the diesel. When you have worked all day, the tank is nearly empty. Fill it at night, before you park the tractor.",
          "If the tank stands empty, especially on winter nights, the air inside it cools and turns to water. The drops go into the diesel and from there into the diesel pump. The rotor of the pump can seize or break, and the whole system is damaged.",
          "So do not leave the filling until morning. Fill the tank at night, then park. Then water will not form.",
        ],
      },
      {
        time: "03:13",
        heading: "Let the water out every morning",
        paragraphs: [
          "There is also a small bowl under the fuel filter. If water has formed in the diesel, it settles at the bottom of this bowl, because it is heavier. Open it at the bottom and let the water out.",
          "When do you do this? (Answer: usually there is no water. When we suspect water, we open it.) And if the water goes in before you suspect it? Leave suspicion aside and make it a routine. Every morning, before you start work, open it a little. When clean diesel comes, close it. This protects your tractor.",
        ],
      },
      {
        time: "04:22",
        heading: "Gearbox, steering and brakes",
        paragraphs: [
          "When do you change the oil at the back of the tractor? (Answer: after 300 or 400 hours.) Change it after 600 hours; it is not needed at 400. The engine takes number 40, SAE 40. The back takes number 50, SAE 50. There is a chart for the oil changes; follow it.",
          "Also check the steering oil and its filter. The brake oil only needs topping up; there is no need to change it.",
        ],
      },
      {
        time: "05:24",
        heading: "The top link: soft soil and hard soil",
        paragraphs: [
          "If you are working in soft, loamy soil, put the top link in the lower hole. If the soil is hard, move it to the upper hole, so that the implement goes in and stays in. Many people leave it in the middle hole.",
          "This part must have some play in it; it has to move. When we check a tractor, we often find that it has been jammed. If the movement is gone, the lift will not respond, and its whole function is finished.",
          "When the ground suddenly becomes hard, this lever moves and the lift raises the implement a little. When the hard place has passed, the implement goes down to its level again.",
          "So do check this. Some people wedge or join it so that it cannot move. Then it will never do its work. It must not be jammed; it must be free to work.",
        ],
      },
      {
        time: "06:41",
        heading: "Lift the implement before you turn",
        paragraphs: [
          "Look at how you turn at the end of the field. The implement is not lifted, you press the inner brake, and you turn with it still in the soil. That is how things break, and the tractor has to strain.",
          "First lift the implement. Then turn. Then bring the tractor straight, and lower it again. Do this at every corner.",
          "(PQNK does not plough. The same rule applies to every tractor-mounted implement, including the PQNK planters: lift first, then turn.)",
          "You already know the work; it only needs a little polish. Act on what I tell you, and you will see the benefit, God willing.",
        ],
      },
      {
        time: "07:30",
        heading: "Engine speed for PTO work",
        paragraphs: [
          "Question: You told us to run the 385 tractor at 1,800 revolutions per minute, so that the engine is not overloaded. What if we have another tractor, a 240, a 260 or a 640?",
          "Trainer: Run them all at about 1,800 in the field. For PTO work, the shaft at the back should turn at 540 revolutions per minute. It reaches 540 only when the engine is at the PTO mark on the meter.",
          "If you run the engine slower, the PTO does not reach its speed. An implement designed for 540 cannot do its full work. The blades of the rotavator, for example, will not turn at the right speed.",
          "And do not think that at 2,500 the work will be better because the engine is running faster. You only burn more diesel.",
          "(Correction by Asif Sharif: the PTO gives 540 revolutions per minute at 1,700 engine revolutions. If the engine runs faster, the PTO also turns faster, although the video says otherwise. So do not run the engine above the PTO mark on the meter of your own tractor: the shaft then turns faster than the implement is built for, which can damage it and is dangerous.)",
          "(PQNK uses the rotavator only for strips 2 inches (5 cm) wide, and only where weeds are intense.)",
        ],
      },
      {
        time: "08:53",
        heading: "Find the PTO mark on the meter",
        paragraphs: [
          "Question: The meter has the letters PTO written on it. What does that mean?",
          "Trainer: It means that you bring the needle to that mark. Then the PTO turns at its full 540 revolutions per minute. It is written clearly on the meter so that you remember it.",
          "Come up here and look. (To the camera: please show the meter.) This is where PTO is written. When the needle comes here, the PTO speed is complete. Whatever you are running from the PTO, a rotavator or any other attachment, run it at this mark.",
          "The green range on the meter is the range for field work, about 1,700 to 1,800, depending on the soil. The higher speeds are for the road. In the field they only waste diesel.",
        ],
      },
    ],
    related: [
      { label: "Field Training 1: Hitching the Implement, Gears and Engine Speed", href: "/farmers-training/field-training-1-hitching-gears-and-engine-speed/" },
      { label: "PQNK Machines", href: "/machines/" },
      { label: "KP-104: The Farm You Only Have to Build Once", href: "/papers/farm-design-and-conversion-to-pqnk/" },
    ],
  },
  {
    slug: "field-training-3-rotavator-for-strip-till",
    number: "3",
    field: {
      byline: "Field training at Maxim Farm, Haroonabad, 14 December 2026. Trainer: Nawazish.",
      language: "Urdu",
    },
    title: "The Rotavator for Strip-Till, Where Weeds Are Intense",
    summary:
      "PQNK does not plough. In some fields where weeds are intense, strips only 2 inches (5 cm) wide and 2 inches deep are opened for the seed, and the rest of the bed stays undisturbed. With the weeds held back in the strip, the new plants establish without competition. This short film shows how the rotavator is prepared for that work: it is made to turn in reverse, so that the soil stays in its place on the bed.",
    videoId: "VNgHvcp7KVw",
    channelName: "Asif Sharif",
    channelUrl: "https://www.youtube.com/@aasifsharif",
    duration: "1:37",
    publishedDate: "2026-12-25",
    sections: [
      {
        time: "00:04",
        heading: "Why the rotavator must turn in reverse",
        paragraphs: [
          "Nawazish (trainer): A rotavator normally turns forward. To make it turn the other way, the drive inside is opened and set in reverse.",
          "When a rotavator turns forward, it disturbs your bed. It gathers the soil, throws it and keeps shifting it ahead. That is why Asif Sahib told us to turn it in reverse. Then the soil falls back in the same place.",
          "(Explanation by Asif Sharif: the rotor of a rotavator is normally set to turn in the same direction as the tractor moves. When its motion is reversed, it works better, and this is what we recommend for strip-till.)",
          "(We suggest strip-till where the beds are not well covered with mulch, and the live mulch, the weeds, is thick and dominates the bed. Strips 2 inches (5 cm) wide and 2 inches deep are made only where the seed rows are going to be planted. The rest of the bed is not tilled.)",
        ],
      },
      {
        time: "00:34",
        heading: "Turn the blades around too",
        paragraphs: [
          "Question: The direction becomes reversed. Then what about the direction of the blades? We were told that the blades must be reversed as well. Please confirm.",
          "Trainer: Yes. Two things change. First, the rotavator turns the other way. Second, the blades must be fitted the other way round. The cutting edge that is now at the bottom will come to the top, because the shaft is turning in reverse. Only then will it work properly.",
          "(Which blades stay on? Asif Sharif: keep only the rows of blades that stand where the seed lines are going to be planted. Remove all the other blades.)",
        ],
      },
      {
        time: "01:12",
        heading: "Let a rotavator mechanic do it",
        paragraphs: [
          "Trainer: This is the gearbox. It is better to call the people who repair rotavators and such implements, and let them do it. Do not do it yourself. (Answer: we have them here. They can come and do it on the farm.)",
          "Nothing else needs to be opened.",
          "(Safety: before anyone touches the blades, switch off the engine, take the tractor out of PTO and rest the rotavator firmly on supports.)",
        ],
      },
    ],
    related: [
      { label: "Field Training 2: Tractor Driving and Maintenance", href: "/farmers-training/field-training-2-tractor-driving-and-maintenance/" },
      { label: "Field Training 1: Hitching the Implement, Gears and Engine Speed", href: "/farmers-training/field-training-1-hitching-gears-and-engine-speed/" },
      { label: "PQNK Machines", href: "/machines/" },
    ],
  },
  {
    slug: "field-training-4-sipp-planter-sowing-and-adjustment",
    number: "4",
    field: {
      byline: "Field training at Maxim Farm, Haroonabad, 14 December 2026. Trainer: Nawazish. With Basit of the farm team.",
      language: "Urdu and Punjabi",
    },
    title: "The SIPP Planter: Sowing and Adjustment",
    summary:
      "Sowing with the SIPP, the Slit Insertion Precision Planter, on old raised beds in an orchard. The farm team shows the trainer a real problem: in many places the seed stays on the mulch and does not touch the soil. Asif Sharif explains the correction: how to set the opening discs and the press wheels, how to choose the seed spool, and why the small brush over the spool must be checked and replaced.",
    videoId: "Y5o-R9YwTak",
    channelName: "Asif Sharif",
    channelUrl: "https://www.youtube.com/@aasifsharif",
    duration: "3:54",
    publishedDate: "2026-12-25",
    sections: [
      {
        time: "00:04",
        heading: "Old beds, sown without tillage",
        paragraphs: [
          "Basit (farm team): When we sow, we have run only the mulcher. We keep the bed as it is. Because it is an old bed, there is some grass on it, such as khabbal (Bermuda grass), and some weeds. The residue of the last crop is also on the bed.",
        ],
      },
      {
        time: "00:34",
        heading: "The seed must touch the soil",
        paragraphs: [
          "This is the SIPP planter. When we sow with it, we make sure that the seed is falling, and it does fall properly. But in many places the seed stays uncovered. In some places, because of the mulch, the seed does not touch the soil. Until it touches the soil, it does not germinate.",
          "Trainer: There is another machine designed for this, the one that makes holes. Run that one and see. (Answer: yes, we will try that one too.)",
          "(The machine that makes holes is the VIPP, the Vertical Insertion Precision Planter. See Field Training 5.)",
          "Basit: Here there are soil and roots, and the seed is not being covered. This is our problem, because we do not use any weedicide here. We will discuss it with Asif Sahib.",
          "Another voice: Use the method he has told us, with the rotavator turning in reverse.",
          "(This is the 2-inch strip-till shown in Field Training 3, for beds where mulch is short and weeds are thick.)",
          "(The correction, by Asif Sharif: first see where the seed is. If the seed is in the soil but is not covered, adjust the press wheels to press harder, so that soil moves into the slit where the seed is placed.)",
          "(If the seed is not going into the soil at all, adjust the soil opening discs, so that they penetrate the soil and place the seed at the required depth.)",
        ],
      },
      {
        time: "01:35",
        heading: "Adjusting the planter and sowing again",
        paragraphs: [
          "The planter is stopped, adjusted and run again between the trees.",
          "The distance between the holes in the seed spool sets where the next seed falls as the spool turns.",
          "(Explanation by Asif Sharif: the seed spool determines the distance at which the seed drops, and whether one seed or more falls at each place. Select the right spool, and check the seed dropping before planting.)",
          "(Clean the seed as well: remove broken and shriveled seed, and grade it, so that the planter drops it accurately.)",
          "(The chart shows the best seed roller, or spool, for each vegetable seed. In the roller code, the first number is the size of the hole in millimetres and the second is the number of holes on the roller. For example, Φ6.5-12 has 12 holes of 6.5 mm.)",
        ],
        table: {
          caption: "Which Seed Roller for Which Seed?",
          headers: ["Seed", "Roller code", "Seeds in each hole", "Plant spacing"],
          rows: [
            ["Spinach", "Φ6.5-12", "2 to 3", "2 to 3 in. (5 to 8 cm)"],
            ["Rape", "Φ3.5-12", "2 to 3", "2 in. (5 cm)"],
            ["Coriander", "Φ6.5-30", "2 to 3", "Not given"],
            ["Chinese cabbage", "Φ4.5-3", "3 to 5", "14 to 18 in. (35 to 45 cm)"],
            ["Celery", "Φ2.5-8", "2 to 3", "3 to 4 in. (8 to 10 cm)"],
            ["Fennel", "Φ7-10", "3 to 5", "2 in. (5 cm)"],
            ["Leeks", "Φ6.5-30", "2 to 3", "0.5 to 0.75 in. (1 to 2 cm)"],
            ["Cabbage", "Φ4-4", "2 to 3", "10 to 12 in. (25 to 30 cm)"],
            ["Baby cabbage", "Φ4-6", "2", "8 in. (20 cm)"],
            ["Flowering cabbage", "Φ3.5-10", "2 to 3", "4 in. (10 cm)"],
            ["Water spinach", "Φ9.5-12", "2", "6 to 8 in. (15 to 20 cm)"],
            ["Crown daisy", "Φ5.5-20", "2 to 3", "1 to 2 in. (3 to 5 cm)"],
            ["Amaranth", "Φ2.5-6", "2 to 3", "6 to 10 in. (15 to 25 cm)"],
            ["Onion (bulbs)", "Φ3.5-10", "2 to 3", "8 to 14 in. (20 to 35 cm)"],
            ["Onion (green)", "Φ4.5-20", "2 to 3", "1 to 2 in. (3 to 5 cm)"],
            ["Kidney bean", "Φ13.5-8", "2 to 3", "4 to 6 in. (10 to 15 cm)"],
            ["Green radish", "Φ5.5-6", "2", "6 to 8 in. (15 to 20 cm)"],
            ["Carrot", "Φ4-8", "2 to 3", "3 to 5 in. (8 to 12 cm)"],
            ["Summer radish", "Φ4.5-8", "1 to 2", "4 in. (10 cm)"],
            ["Cherry radish", "Φ4-10", "1 to 2", "3 in. (8 cm)"],
            ["White radish", "Φ5-6", "1 to 2", "7 in. (18 cm)"],
            ["Beets", "Φ6.5-4", "1 to 2", "8 to 10 in. (20 to 25 cm)"],
            ["Turnips", "Φ5.5-4", "1 to 2", "10 to 12 in. (25 to 30 cm)"],
          ],
          pictures: [
            {
              header: "Seed photo",
              alt: "seed",
              srcs: [
                "/images/farmers-training/seed-rollers/01-seed.jpg",
                "/images/farmers-training/seed-rollers/02-seed.jpg",
                "/images/farmers-training/seed-rollers/03-seed.jpg",
                "/images/farmers-training/seed-rollers/04-seed.jpg",
                "/images/farmers-training/seed-rollers/05-seed.jpg",
                "/images/farmers-training/seed-rollers/06-seed.jpg",
                "/images/farmers-training/seed-rollers/07-seed.jpg",
                "/images/farmers-training/seed-rollers/08-seed.jpg",
                "/images/farmers-training/seed-rollers/09-seed.jpg",
                "/images/farmers-training/seed-rollers/10-seed.jpg",
                "/images/farmers-training/seed-rollers/11-seed.jpg",
                "/images/farmers-training/seed-rollers/12-seed.jpg",
                "/images/farmers-training/seed-rollers/13-seed.jpg",
                "/images/farmers-training/seed-rollers/14-seed.jpg",
                "/images/farmers-training/seed-rollers/15-seed.jpg",
                "/images/farmers-training/seed-rollers/16-seed.jpg",
                "/images/farmers-training/seed-rollers/17-seed.jpg",
                "/images/farmers-training/seed-rollers/18-seed.jpg",
                "/images/farmers-training/seed-rollers/19-seed.jpg",
                "/images/farmers-training/seed-rollers/20-seed.jpg",
                "/images/farmers-training/seed-rollers/21-seed.jpg",
                "/images/farmers-training/seed-rollers/22-seed.jpg",
                "/images/farmers-training/seed-rollers/23-seed.jpg",
              ],
            },
            {
              header: "Best roller",
              alt: "seed roller",
              srcs: [
                "/images/farmers-training/seed-rollers/01-roller.jpg",
                "/images/farmers-training/seed-rollers/02-roller.jpg",
                "/images/farmers-training/seed-rollers/03-roller.jpg",
                "/images/farmers-training/seed-rollers/04-roller.jpg",
                "/images/farmers-training/seed-rollers/05-roller.jpg",
                "/images/farmers-training/seed-rollers/06-roller.jpg",
                "/images/farmers-training/seed-rollers/07-roller.jpg",
                "/images/farmers-training/seed-rollers/08-roller.jpg",
                "/images/farmers-training/seed-rollers/09-roller.jpg",
                "/images/farmers-training/seed-rollers/10-roller.jpg",
                "/images/farmers-training/seed-rollers/11-roller.jpg",
                "/images/farmers-training/seed-rollers/12-roller.jpg",
                "/images/farmers-training/seed-rollers/13-roller.jpg",
                "/images/farmers-training/seed-rollers/14-roller.jpg",
                "/images/farmers-training/seed-rollers/15-roller.jpg",
                "/images/farmers-training/seed-rollers/16-roller.jpg",
                "/images/farmers-training/seed-rollers/17-roller.jpg",
                "/images/farmers-training/seed-rollers/18-roller.jpg",
                "/images/farmers-training/seed-rollers/19-roller.jpg",
                "/images/farmers-training/seed-rollers/20-roller.jpg",
                "/images/farmers-training/seed-rollers/21-roller.jpg",
                "/images/farmers-training/seed-rollers/22-roller.jpg",
                null,
              ],
            },
          ],
        },
      },
      {
        time: "02:09",
        heading: "Look behind the planter",
        paragraphs: [
          "Farm team: The seed is falling, but there is no soil on it. Look, your bed is this hard, and there is still grass on it. The seed falls, but the soil does not cover it, so it does not touch the soil.",
          "Trainer: You are right. (He bends down, moves the mulch aside and looks for the seed.) See, the seed is lying outside the slit.",
          "(Check this in your own field: stop after a few feet, open the slit and look. The seed must be inside the slit and touching the soil. If it is lying on the mulch, adjust the planter before you go on.)",
        ],
      },
      {
        time: "02:59",
        heading: "Why too much seed falls",
        paragraphs: [
          "Farm team: (Holding the seed spool.) This part has grooves. As it turns, it takes the seed and carries it forward. There should be no gap here through which seed can pass. It should be covered and closed. The other machine has this cover, but this one does not. That is why too much seed falls. Small seed cannot be sown properly with it.",
          "(Explanation by Asif Sharif: the cavity in the seed spool should pick up the seed and hold it until it drops down through the pipe. A small brush keeps any additional seed from falling through. This brush wears off. Check it, adjust it, and replace it when it is worn out.)",
        ],
      },
      {
        time: "03:18",
        heading: "Blocked pipes and small seed",
        paragraphs: [
          "Question: And when this pipe becomes blocked?",
          "Answer: It happens, but not often. In normal work the seed keeps falling little by little. If the pipe is blocked, we clear it.",
          "The technical issue is with small seed. When we sow small seed, the seed rate becomes too high.",
          "(With small seed, check the seed rate before you sow: turn the planter over a measured length, collect the seed and weigh it.)",
        ],
      },
    ],
    related: [
      { label: "PQNK Machines: the SIPP planter", href: "/machines/sipp-planter/" },
      { label: "PQNK Machines: the VIPP planter", href: "/machines/vipp-planter/" },
      { label: "Field Training 5: The VIPP Planter: Sowing and Adjustment", href: "/farmers-training/field-training-5-vipp-planter-sowing-and-adjustment/" },
      { label: "Field Training 3: The Rotavator for Strip-Till, Where Weeds Are Intense", href: "/farmers-training/field-training-3-rotavator-for-strip-till/" },
    ],
  },
  {
    slug: "field-training-5-vipp-planter-sowing-and-adjustment",
    number: "5",
    field: {
      byline: "Field training at Maxim Farm, Haroonabad, 14 December 2026. Trainer: Nawazish.",
      language: "Urdu and Punjabi",
    },
    title: "The VIPP Planter: Sowing and Adjustment",
    summary:
      "Working with the VIPP, the Vertical Insertion Precision Planter, on permanent raised beds and through mulch. The training shows how tight the chain should be, how to set the sowing depth, and why the seed must go through the mulch and into the soil. Asif Sharif adds the corrections: the right seed spool, evenly spread mulch, true beds, and nuts and bolts tightened every few days.",
    videoId: "V25oj6zMZKY",
    channelName: "Asif Sharif",
    channelUrl: "https://www.youtube.com/@aasifsharif",
    duration: "10:55",
    publishedDate: "2026-12-25",
    sections: [
      {
        time: "00:04",
        heading: "How tight should the chain be?",
        paragraphs: [
          "Nawazish (trainer): This is the chain. You can feel that it is loose. It is like the chain of your motorcycle. Loosen these bolts and move the shaft back a little. The chain must not rub against this part. It should have only this much slack, the same as you leave in the chain of your bike.",
          "Simply loosen the bolts and move the shaft back, and the chain becomes tight. If it keeps rubbing, it will be damaged, it will be cut and it will break.",
          "When you feel that it is tight enough, tighten the bolts again. It must still have a little slack.",
          "Adjust the bolts on both sides equally. If one side is ahead of the other, the shaft will not be straight.",
          "(Safety: switch off the engine and lower the planter to the ground before you touch the chain.)",
        ],
      },
      {
        time: "01:22",
        heading: "First trials on a hard bed",
        paragraphs: [
          "Look how hard this bed is, and the planter still goes to depth. Wait. The depth is too much; make it less. (The depth is changed and the planter runs again.) Now it is less. That is better.",
          "(Explanation by Asif Sharif: the VIPP places the seed at a depth of 1 to 2 inches (2.5 to 5 cm). Loose soil falls on the seed, which is enough to cover it, and even small broadleaf seed emerges without difficulty.)",
          "(The operator must make sure that the seed is going into the soil, and is not being dropped in or over the mulch. This is enough.)",
        ],
      },
      {
        time: "02:40",
        heading: "Setting the sowing depth",
        paragraphs: [
          "You may have to set the depth separately in every field, and even on every bed.",
          "If you want less depth, lengthen the wheel. The adjustment is here, and there is no other. To reduce the depth we raise the frame; the wheel goes down on this side. This is how it is adjusted.",
          "(Wheel down for less depth, wheel up for more depth. This is the only adjustment for seed placement, which keeps it simple.)",
        ],
      },
      {
        time: "03:23",
        heading: "Broken seed inside the planter",
        paragraphs: [
          "There is an issue with the seed. Take out the seed spool and look at it. Is the fitting of the spool right?",
          "The rotor itself is breaking the seed; it is making porridge of it. Open the rotor and check it. The fault is there.",
          "(The correction, by Asif Sharif: select the right spool, one that takes the seed fully into its cavity, so that no seed stands out of the gutter ring of the spool. This gives accurate seed-to-seed distance and eliminates breakage of the seed.)",
          "(The seed spool is the roller that picks up the seed. The chart of which seed roller suits which seed is in Field Training 4.)",
        ],
      },
      {
        time: "06:21",
        heading: "Cutting the mulch, and good springs",
        paragraphs: [
          "Look, this solves your mulch problem. It should go through the mulch and not gather it.",
          "Ask for new springs of good quality. After a few seasons these have lost their strength.",
          "(Weak springs must be replaced with good ones.)",
        ],
      },
      {
        time: "06:54",
        heading: "A part that comes loose",
        paragraphs: [
          "This part has come loose. The pin became slack and came out, so the part moves freely and the distance is disturbed.",
          "It cannot be fixed in one place for ever, because you have to move it a little forward and back. But there must be a proper way to hold it. A pin that goes right through would hold it.",
          "We will take it to the workshop. I will check the seed spools as well, and if they are damaged I will replace them.",
          "(Explanation by Asif Sharif: this is mainly a maintenance issue. The machine vibrates during operation, so tighten the nuts and bolts regularly, every few days.)",
        ],
      },
      {
        time: "08:22",
        heading: "Sowing through mulch",
        paragraphs: [
          "Farm team: The seed is going only into the mulch. It is not going into the soil.",
          "Trainer: It must go into the soil. Adjust it. (The planter is adjusted and tried again.) Now it is gathering the mulch.",
          "(The correction, by Asif Sharif: the mulch should be evenly spread on the beds. Use a mulcher to chop the crop residue and spread it evenly, so that the beaks of the machine can reach the soil and place the seed in it.)",
        ],
      },
      {
        time: "10:11",
        heading: "Look under the mulch",
        paragraphs: [
          "Farm team: There is no seed here. The planter is making the hole, but the seed is not going in. The seed is lying in the mulch, and this one is lying outside.",
          "The seed must go in here, into the soil, and be covered. Only then will it grow. This seed is lying on top of the mulch. It does not touch the soil; under it there is grass or mulch. This seed will not come up, because the soil is far away.",
          "Trainer: The bed is also low in some places and high in others.",
          "(The correction, by Asif Sharif: rebuild the beds to correct their profile and make the top even, for accurate line-to-line and seed-to-seed placement. Beds lose their shape when wide tires pass through the furrows, and with irrigation water and rain.)",
          "(Check this in your own field: stop after a few feet, move the mulch aside and look. The seed must be in the soil. If it is in the mulch, adjust the planter before you go on.)",
        ],
      },
    ],
    related: [
      { label: "PQNK Machines: the VIPP planter", href: "/machines/vipp-planter/" },
      { label: "Field Training 4: The SIPP Planter, with the seed roller chart", href: "/farmers-training/field-training-4-sipp-planter-sowing-and-adjustment/" },
      { label: "Field Training 3: The Rotavator for Strip-Till, Where Weeds Are Intense", href: "/farmers-training/field-training-3-rotavator-for-strip-till/" },
    ],
  },
  {
    slug: "field-training-6-planters-and-machinery-operation",
    number: "6",
    field: {
      byline: "Field training at Maxim Farm, Haroonabad, 14 December 2026. Trainer: Nawazish, with the farm team and visiting farmers.",
      language: "Urdu and Punjabi",
    },
    title: "Planters and Machinery Operation: Questions and Answers",
    summary:
      "Farmers and the farm team ask, the trainer answers, and Asif Sharif adds his explanations. What to check before a planter leaves the shed, what to watch while it works, how to store it, why wide tractor tires damage raised beds, how to keep water out of the diesel pump, how fast to run a thresher, when to use the SIPP and when the VIPP, and how thick the mulch should be.",
    videoId: "Dt0LcIaiQgQ",
    channelName: "Asif Sharif",
    channelUrl: "https://www.youtube.com/@aasifsharif",
    duration: "14:13",
    publishedDate: "2026-12-25",
    sections: [
      {
        time: "00:04",
        heading: "Why a planter cuts or wastes seed",
        paragraphs: [
          "Nawazish (trainer): The fault in this planter is that it is cutting the seed. There is a gap between the roller and the body. Seed that enters this gap is cut. There should be no such gap. Seed should fall only by its own path and not go to the sides.",
          "Our older planter, the SIPP, had a similar issue with fine seed, such as kalonji (black seed) and zeera (cumin). Seed leaked from the sides and was wasted. The workshop tells me that they have now improved this. The same improvement should be fitted here as well.",
          "(The seed leak has been corrected. A farmer with an older SIPP should send it to the workshop for the upgrade.)",
          "When feedback like yours comes from the field, the machine is improved. That is how improvement comes.",
        ],
      },
      {
        time: "02:16",
        heading: "Two planters for two kinds of bed",
        paragraphs: [
          "Use both planters. There is a time when all the work comes together, the area is large, and the soil reaches the right moisture everywhere at once. One planter cannot finish it.",
          "Use one planter on the fresh beds, and the other on the hard beds that have grass on them.",
          "(Explanation by Asif Sharif: the SIPP is a general-purpose planter, meant for all crops and situations. It has a wide range of adjustments, to fine-tune it for each situation, and it is at least twice as fast as the VIPP. It needs a well-trained operator to adjust and manage it properly.)",
          "(The VIPP is mainly designed to plant crop-in-crop. It inserts the seed vertically, which makes it a slower machine. It has far fewer adjustments, and even an untrained operator can manage it fairly well.)",
          "There is no problem with the bed maker that makes the furrows. It is working well.",
        ],
      },
      {
        time: "03:52",
        heading: "Before the machine leaves the shed",
        paragraphs: [
          "Farm team: Our staff, supervisors and trainees are all here. Please tell us the basic procedure for operating machinery. What should we check when we take the machine out, while it is working, and when we store it?",
          "Trainer: Before you take the planter out of the shed, check all the seed boxes. Put a little seed in each box; do not fill them. Run the planter there and see whether the seed falls properly from every one.",
          "Check that the distance between the seeds is right. If it needs adjustment, do it there.",
          "Then oil the chains, and check the bolts and other parts. Do all this in the shed, and only then go to the field.",
        ],
      },
      {
        time: "05:17",
        heading: "Is the field ready?",
        paragraphs: [
          "Look at the field first. Take the bed maker as an example. Until the soil has the right moisture, which we call wattar, it cannot do its full work. It will not give the soil its shape.",
          "Also look at the mulch. If there is a heap of mulch and you drive the machine over it, the machine will only gather it. Spread the heap evenly first, and then work.",
          "(This is the same rule as in Field Training 5: mulch must be chopped and evenly spread, so that the planter can reach the soil.)",
        ],
      },
      {
        time: "05:53",
        heading: "While the planter is working",
        paragraphs: [
          "With the planter that makes holes, the VIPP, the only adjustment is the depth. For more depth, raise the wheel. For less depth, open the wheel downward.",
          "One person should walk behind the planter and keep watch. A spring may have fallen off while the planter goes on working. The driver will not know. The driver cannot know.",
          "Now and then this person should check: is the seed really falling, is it falling in the right place, and is soil coming over it? You must make sure of this.",
        ],
      },
      {
        time: "06:41",
        heading: "Storing the planter",
        paragraphs: [
          "When you store the planter, empty the seed boxes completely.",
          "Wash off the soil from the discs and other places. Stand the machine on bricks or on a brick floor, not on the soil.",
          "Where the paint has come off, put a little oil so that it does not rust.",
        ],
      },
      {
        time: "07:29",
        heading: "Wide tires and the sides of the bed",
        paragraphs: [
          "Farm team: The tires on our tractors are 15 inches (38 cm) wide. We want narrower tires, so that there is less compaction. Is there a solution?",
          "Trainer: On the small tractors, such as the MF 240, the tires are 12 inches (30 cm) wide. On most others they are 13 inches (33 cm), and on this one 15 inches (38 cm). Our tractor industry does not use anything narrower. I will ask in the markets of Karachi and Lahore whether a 9-inch (23 cm) tire is available for a rim of 28 or 30 inches (71 or 76 cm).",
          "Farm team: The small tractors manage well. The problem is with the big ones. When the tire presses the bottom of the furrow, that is what we want. But a wide tire also presses the sides of the bed, on the right and on the left.",
          "Trainer: The tractor goes in front, and the bed maker comes behind it.",
          "(Explanation by Asif Sharif: a furrow that is 18 inches (46 cm) wide at the top is about 8 inches (20 cm) wide at the bottom. So the tire should be as close to 8 inches as possible. The workable range is 9 to 13 inches (23 to 33 cm).)",
          "(Wider tires compact the sides of the beds, which restricts seepage and aeration. They also spoil the shape of the bed.)",
          "(The 18-inch furrow is not a fixed rule. The bed and the furrow are adjusted to the tractor in use.)",
        ],
      },
      {
        time: "09:46",
        heading: "Take the water out of the diesel every day",
        paragraphs: [
          "It is like a person who breathes in dirt: the lungs become ill. In the same way, dirt and water must not go inside the engine.",
          "Take the water out every day. This saves the pump. It is especially important in winter.",
          "Fill the diesel tank at night, before you sleep. Filling it in the morning gives no benefit.",
          "(When the tank stands half empty on a cold night, moisture from the air collects inside it and goes into the diesel. A full tank leaves no room for it.)",
          "(Explanation by Asif Sharif: when water gets into the fuel, it goes into the injection system. This reduces the efficiency of the engine and wears out the parts. There is a water discharge tap at the bottom of the fuel filter housing. Open it regularly to let the water out.)",
        ],
      },
      {
        time: "10:18",
        heading: "How fast should the thresher run?",
        paragraphs: [
          "Question: At what engine speed should the thresher run?",
          "Trainer: The person who designed and built the thresher will tell you. There is no single standard, because each one is built differently.",
          "If you run it too fast, it breaks the grain, or the grain is thrown out with the straw. These problems come from the wrong speed. So ask the maker for the right speed, and follow it.",
        ],
      },
      {
        time: "11:45",
        heading: "A farmer with old beds and thick mulch",
        paragraphs: [
          "Visiting farmer: We have the same problem. Our beds are old, and a grass has spread its net over them. So we are now buying the machine that makes holes.",
          "We have cut everything and laid mulch on the beds, 4 to 6 inches (10 to 15 cm) thick. We want to sow maize in it in the last week of January. Will this machine work there, or the other one?",
          "Trainer: When you go to buy the machine, tell them exactly this: how much mulch you have on the beds. They will tell you whether it will work as it is, or whether the mulch must be cut finer. They may also upgrade the machine for you.",
          "Farmer: We are buying it for this reason only, so that the mulch stays where it is and the seed is still sown.",
          "(The answer, by Asif Sharif: mulch 4 to 6 inches thick is never recommended. Apply at most 4 inches (10 cm) of chopped mulch, and this only for the first crop, when the cover crop has been skipped. Spread the crop residue evenly with a mulcher. When the conditions are made properly, the VIPP performs well.)",
        ],
      },
      {
        time: "13:18",
        heading: "What the field taught us about the VIPP",
        paragraphs: [
          "Trainer: The planter is working on the hard bed, in the grass. In the thick mulch it is not working. I have noted it, and they will be told.",
          "The second point is the springs. They are breaking again and again. If the spring does not work, the beak does not open and the seed does not come out. Better springs must be made.",
          "I have already told them, and I will also give a full written report.",
          "(Explanation by Asif Sharif: better quality springs, with a long life, are now used. For the mulch, see the answer above: at most 4 inches, chopped and evenly spread.)",
        ],
      },
    ],
    related: [
      { label: "PQNK Machines: the VIPP planter", href: "/machines/vipp-planter/" },
      { label: "PQNK Machines: the SIPP planter", href: "/machines/sipp-planter/" },
      { label: "Field Training 5: The VIPP Planter: Sowing and Adjustment", href: "/farmers-training/field-training-5-vipp-planter-sowing-and-adjustment/" },
      { label: "Field Training 4: The SIPP Planter, with the seed roller chart", href: "/farmers-training/field-training-4-sipp-planter-sowing-and-adjustment/" },
      { label: "KP-250: Tractor Traction, from Engine to Soil (tire width and raised beds)", href: "/papers/tractor-traction-from-engine-to-soil/" },
      { label: "Field Training 2: Tractor Driving and Maintenance", href: "/farmers-training/field-training-2-tractor-driving-and-maintenance/" },
    ],
  },
];

/** "Farmers Training 6.4" for Asif Sharif's own sessions, "Field Training 1" for the field films. */
export function sessionLabel(s: TrainingSession) {
  return `${s.field ? "Field Training" : "Farmers Training"} ${s.number}`;
}

export function getTrainingSession(slug: string) {
  return trainingSessions.find((s) => s.slug === slug);
}
