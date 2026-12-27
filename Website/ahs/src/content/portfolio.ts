export const rooms = {
  kitchen: "Kitchens",
  bathroom: "Bathrooms",
  interior: "Interiors",
  outdoor: "Outdoor kitchens",
} as const;

type Project = {
  id: string;
  room: keyof typeof rooms;
  title: string;
  intro: string;
  cover: number;
  portraitCover?: boolean;
  shots: { src: string; title: string; text: string; alt: string }[];
};

export const projects: Project[] = [
  {
    id: "wood-island",
    room: "kitchen",
    title: "Three seats at the counter",
    intro:
      "With the sink under the window and the range against the side wall, there's a clear run of wood from one end of the island to the other. Three stools tuck under the overhang on the living room side.",
    cover: 0,
    shots: [
      {
        src: "/projects/06-01.webp",
        title: "Room for three",
        text: "The stools face the range, with a row of pendant lights overhead.",
        alt:
          "Wood island with three black stools and pendant lights, looking toward the living room.",
      },
      {
        src: "/projects/06-02.webp",
        title: "The wood top",
        text: "Narrow strips of light and dark wood run the length of the island.",
        alt: "Striped wood countertop between white cabinets and black stools.",
      },
      {
        src: "/projects/06-03.webp",
        title: "Pot filler",
        text: "The pot filler folds flat against the patterned tile.",
        alt: "Folding pot filler above the gas range and patterned tile behind it.",
      },
      {
        src: "/projects/06-04.webp",
        title: "Under the window",
        text: "The dark counter runs right up to the edge of the gold-toned sink.",
        alt: "Rectangular gold-toned sink with a tall spring faucet beside the window.",
      },
    ],
  },
  {
    id: "white-kitchen",
    room: "kitchen",
    title: "Four seats around one corner",
    intro:
      "The old breakfast bar had room for stools along one side. We extended the overhang around the corner of the new island. Now four people can sit together and the aisle by the sink stays clear.",
    cover: 3,
    shots: [
      {
        src: "/projects/03a-01.webp",
        title: "Original kitchen",
        text: "Three brackets held up the narrow overhang on the old island.",
        alt: "Light wood cabinets and a short island on a square tile floor.",
      },
      {
        src: "/projects/03a-03.webp",
        title: "Taking up the floor",
        text: "The same tile ran through the kitchen and into the next room.",
        alt: "Partially removed floor tile in front of the original kitchen cabinets.",
      },
      {
        src: "/projects/03a-05.webp",
        title: "The work side",
        text: "The sink stays by the window, just across the aisle from the island.",
        alt: "Long white island facing the sink, with two drum lights overhead.",
      },
      {
        src: "/projects/03a-06.webp",
        title: "The seating side",
        text: "A square post supports the overhang where the two rows of stools meet.",
        alt: "Upholstered stools tucked under adjacent sides of the white island.",
      },
    ],
  },
  {
    id: "espresso-kitchen",
    room: "kitchen",
    title: "Taking out the raised bar",
    intro:
      "Passing a plate across this island used to mean lifting it over the ledge behind the faucet. We took out the raised bar and ran one level counter from the sink to the stools.",
    cover: 2,
    shots: [
      {
        src: "/projects/07-01.webp",
        title: "Before",
        text: "The bar sat higher than the counter on the kitchen side.",
        alt: "Two-level island with a raised ledge, wood cabinets and a ladder.",
      },
      {
        src: "/projects/07-04.webp",
        title: "At the sink",
        text: "A serving dish fits on the counter behind the faucet.",
        alt: "White sink in a single level of stone opposite dark cabinets and double ovens.",
      },
      {
        src: "/projects/07-03.webp",
        title: "At the end",
        text: "Two stools fit side by side across the short end of the island.",
        alt: "Level island with stools on two sides beneath a row of pendant lights.",
      },
    ],
  },
  {
    id: "green-island",
    room: "kitchen",
    title: "An apron sink in a green island",
    intro:
      "We cut the white counter to fit around the sink, leaving the ribbed front exposed above the green doors. You can stand right up against the basin, with the dishwasher on your left.",
    cover: 0,
    shots: [
      {
        src: "/projects/09-04.webp",
        title: "The end panel",
        text: "Crossed trim fills the end panel, with an outlet just below the countertop.",
        alt: "Sage green island with crossed trim, an electrical outlet and a white overhang.",
      },
      {
        src: "/projects/09-05.webp",
        title: "The sink front",
        text: "Vertical grooves run across the white apron above the green doors.",
        alt: "Fluted apron-front sink with a black faucet and cabinet pulls.",
      },
      {
        src: "/projects/09-06.webp",
        title: "Over the range",
        text: "The hood lights pick out the herringbone pattern in the tile.",
        alt: "Black hood, folding faucet and double-oven range against a herringbone backsplash.",
      },
      {
        src: "/projects/09-03.webp",
        title: "The full kitchen",
        text: "The island is the only bank of green cabinets in the room.",
        alt: "Green island facing white cabinets with dark hardware.",
      },
    ],
  },
  {
    id: "waterfall-counter",
    room: "kitchen",
    title: "A waterfall edge in white",
    intro:
      "We carried the white countertop down to the floor at one end of the island. That waterfall edge covers the side of the cabinet and frames the last gray panel.",
    cover: 1,
    shots: [
      {
        src: "/projects/10-02.webp",
        title: "The long side",
        text: "Setting the sink near one end frees up a stretch of counter beside it.",
        alt: "Gray paneled island with the sink offset to one end.",
      },
      {
        src: "/projects/10-01.webp",
        title: "The corner joint",
        text: "The white top meets the end panel at a right angle.",
        alt: "White waterfall edge beside a stainless sink and spring faucet.",
      },
    ],
  },
  {
    id: "navy-island",
    room: "kitchen",
    title: "Open shelves around the hood",
    intro:
      "The microwave used to hang between the upper cabinets. Now open shelves run along the tiled wall on either side of a steel hood. The lower shelf turns the corner toward the window.",
    cover: 1,
    portraitCover: true,
    shots: [
      {
        src: "/projects/08-01.webp",
        title: "Original cabinets",
        text: "Wood cabinets filled the space between the window and the pantry.",
        alt: "Original kitchen with wood upper cabinets, a built-in microwave and a small island.",
      },
      {
        src: "/projects/08-02.webp",
        title: "Open shelving",
        text: "The tall patterned backsplash continues behind the shelves.",
        alt: "Navy island and white cabinets facing a tiled wall with open wood shelves.",
      },
    ],
  },
  {
    id: "tub-to-shower",
    room: "bathroom",
    title: "Where the tub used to be",
    intro:
      "Once the tub came out, we built a bench along the right wall and framed a shelf between the studs. Now there’s just a low curb to step over, and the shelf keeps shampoo bottles off the seat.",
    cover: 4,
    portraitCover: true,
    shots: [
      {
        src: "/projects/02-02.webp",
        title: "Removing the doors",
        text: "One frosted panel rests in the tub. The metal frame is still in place.",
        alt: "A sliding door panel resting inside the old white tub.",
      },
      {
        src: "/projects/02-03.webp",
        title: "Framing the shelf",
        text: "The small rectangle between the studs sets the size of the shelf.",
        alt: "Exposed studs and framing for the wall recess and shower seat.",
      },
      {
        src: "/projects/02-04.webp",
        title: "Building the bench",
        text: "The seat runs the full depth of the shower, opposite the plumbing.",
        alt: "Unfinished bench beside a low curb and a recessed shelf.",
      },
      {
        src: "/projects/02-06.webp",
        title: "Fitting the tile",
        text: "The tile wraps around the bottom corners of the recess.",
        alt: "Large wall tiles cut around the shower recess with the bench still unfinished.",
      },
      {
        src: "/projects/02-09.webp",
        title: "The finished shower",
        text: "Clear sliding doors sit on the new curb. The hand shower is on the left.",
        alt: "Glass shower with veined walls, a dark bench and handheld spray.",
      },
    ],
  },
  {
    id: "diamond-tile",
    room: "bathroom",
    title: "A shower bench beside the tub",
    intro:
      "A half wall separates the tub from the shower. We built a tiled bench along the shower side and set clear glass on top of the wall. Daylight from both windows reaches the seat.",
    cover: 3,
    portraitCover: true,
    shots: [
      {
        src: "/projects/12-01.webp",
        title: "Before the glass",
        text: "The half wall ends just below the windowsill.",
        alt: "Corner tub next to the tiled shower before the glass went in.",
      },
      {
        src: "/projects/12-02.webp",
        title: "Floor tile",
        text: "Small black diamonds mark the corners of the larger floor tiles.",
        alt: "Light floor tiles with black diamond insets between the vanity and shower.",
      },
      {
        src: "/projects/12-05.webp",
        title: "Tub fittings",
        text: "The hand sprayer rests in a cradle above the spout.",
        alt: "Wall-mounted tub faucet with cross handles and a hand sprayer.",
      },
      {
        src: "/projects/12-07.webp",
        title: "Inside the shower",
        text: "A shelf near the bottom of the recess leaves a shallow spot for soap.",
        alt:
          "Shower bench below the glass divider and a recessed shelf beside the shuttered windows.",
      },
    ],
  },
  {
    id: "black-trim",
    room: "bathroom",
    title: "Black trim around the shower shelf",
    intro:
      "We lined the recessed shelf with the same pale tile as the shower walls. A thin black frame outlines the opening and matches the handle on the glass door.",
    cover: 3,
    portraitCover: true,
    shots: [
      {
        src: "/projects/13-01.webp",
        title: "Waterproofing",
        text: "The waterproof coating covers the walls, the seat and the inside of the shelf.",
        alt: "Unfinished shower with a waterproofed bench, recessed shelf and linear drain.",
      },
      {
        src: "/projects/13-02.webp",
        title: "The tile cuts",
        text: "The veining runs right up to the black edge of the recess.",
        alt: "Black trim around a recessed shelf in pale, veined tile.",
      },
      {
        src: "/projects/13-04.webp",
        title: "Vanity hardware",
        text: "The drawer pulls match the black handle on the glass door.",
        alt: "Wood vanity with black pulls facing the tiled shower.",
      },
      {
        src: "/projects/13-03.webp",
        title: "Window light",
        text: "The octagonal window sits just outside the shower glass.",
        alt: "Finished shower with a square black showerhead and an octagonal window beside it.",
      },
    ],
  },
  {
    id: "paneled-staircase",
    room: "interior",
    title: "The view from the front door",
    intro:
      "From the front door, you can see both turns in the staircase. Dark wood treads and white risers replaced the old carpet. The trim along the wall runs level across the landing, then climbs at the same angle as the steps.",
    cover: 4,
    portraitCover: true,
    shots: [
      {
        src: "/grand-staircase/gallery/01-before.webp",
        title: "Original stairs",
        text: "Carpet covered the steps and both landings. The wall was bare.",
        alt: "Carpeted staircase beside a plain two-story foyer wall.",
      },
      {
        src: "/projects/03b-05.webp",
        title: "Fitting the panels",
        text: "The panels went up in sections while the handrail was off.",
        alt: "Unpainted wall panels beside the stripped staircase.",
      },
      {
        src: "/grand-staircase/gallery/05-paint.webp",
        title: "The angled cut",
        text: "The bottom of each panel meets the sloping trim at a different height.",
        alt: "White trim meeting at an angle above the first landing.",
      },
      {
        src: "/grand-staircase/gallery/07-rails.webp",
        title: "Setting the posts",
        text: "A square wood post anchors each change in direction.",
        alt: "Wood posts and rails in place before the iron balusters went in.",
      },
      {
        src: "/grand-staircase/gallery/11-after.webp",
        title: "The finished entry",
        text: "Slim black balusters leave the white paneling visible through the railing.",
        alt: "Dark wood treads, white risers and black balusters against the paneled stair wall.",
      },
      {
        src: "/grand-staircase/gallery/10-landing.webp",
        title: "Upstairs",
        text: "From the top landing you can see all three flights.",
        alt: "View down over the two turns in the handrail toward the sitting room.",
      },
    ],
  },
  {
    id: "reading-nook",
    room: "interior",
    title: "A reading light for each seat",
    intro:
      "The bookcases are just far enough apart for a two-seat sofa. We mounted a reading lamp above each armrest, so the cabinet tops are free for a book or a cup of coffee.",
    cover: 3,
    shots: [
      {
        src: "/projects/05-02.webp",
        title: "Before the lamps",
        text: "The two wiring holes mark where the lamps will sit above the sofa.",
        alt: "Open shelves around a central recess with two wiring holes.",
      },
      {
        src: "/projects/05-03.webp",
        title: "Swing arms",
        text: "Each reader can swing a lamp closer without moving the other one.",
        alt: "Pair of adjustable wall lamps between the bookcases.",
      },
      {
        src: "/projects/05-07.webp",
        title: "Beside the sofa",
        text: "The low cabinet doubles as a side table.",
        alt: "Right-hand bookcase and low cupboard beside the sofa.",
      },
      {
        src: "/projects/05-04.webp",
        title: "The top shelf",
        text: "A row of shelves spans the width of the sofa, joining the two bookcases.",
        alt: "Burgundy sofa beneath two reading lamps and built-in shelving.",
      },
    ],
  },
  {
    id: "fireplace-wall",
    room: "interior",
    title: "Six shelves, no brackets in sight",
    intro:
      "We mounted three pairs of metal brackets on each side of the fireplace. Then we slid each shelf into place, hiding the hardware inside the wood.",
    cover: 1,
    shots: [
      {
        src: "/projects/04-02.webp",
        title: "The supports",
        text: "Pencil lines mark the height of each shelf on both sides of the fireplace.",
        alt:
          "Shelf brackets above white base cabinets on both sides of the unfinished fireplace wall.",
      },
      {
        src: "/projects/04-04.webp",
        title: "The finished wall",
        text: "The shelves fill the two recesses above the white cabinets.",
        alt: "Six wood shelves flanking a wall-mounted TV and fireplace.",
      },
    ],
  },
  {
    id: "curved-iron",
    room: "interior",
    title: "Fitting a curved iron handrail",
    intro:
      "The tightest bend in this handrail is down at the foot of the stairs. The iron curls back on itself there, then follows the broad curve of the wall up to the landing.",
    cover: 2,
    portraitCover: true,
    shots: [
      {
        src: "/projects/14-01.webp",
        title: "Grinding the bend",
        text: "We ground the bend smooth with the rail in place.",
        alt: "A worker using a grinder on the iron handrail beside unfinished stairs.",
      },
      {
        src: "/projects/14-02.webp",
        title: "Torch work",
        text: "The torch heats a short section where the rail meets an upright.",
        alt: "A worker heating a section of railing with a torch.",
      },
      {
        src: "/projects/14-03.webp",
        title: "The finished rail",
        text: "Small twists in the upright bars repeat all the way to the landing.",
        alt: "Curved black handrail above a white half wall and dark wood stairs.",
      },
    ],
  },
  {
    id: "beverage-center",
    room: "interior",
    title: "A bar that fits the alcove",
    intro:
      "Two small lights under the arch shine onto the counter between the glass cabinets. We tucked a wine rack under each cabinet and fitted the cooler below the counter.",
    cover: 0,
    portraitCover: true,
    shots: [
      {
        src: "/projects/11-02.webp",
        title: "The full width",
        text: "Drawers and cupboards fill the space on either side of the cooler.",
        alt: "Dark wood bar with glass-front cabinets, an arched opening and a built-in cooler.",
      },
      {
        src: "/projects/11-03.webp",
        title: "Bottle racks",
        text: "The diagonal dividers give each bottle its own slot.",
        alt: "Diamond-shaped bottle racks beside the textured backsplash.",
      },
    ],
  },
  {
    id: "outdoor-kitchen",
    room: "outdoor",
    title: "From framing to finished grill",
    intro:
      "The patio post stood right where the counter needed to turn. We built the frame around it. Now there's room for a platter on either side of the grill and three drawers for tools just to the right.",
    cover: 4,
    shots: [
      {
        src: "/projects/01-01.webp",
        title: "Fitting the frame",
        text: "The long run holds the grill. The short one turns around the post.",
        alt: "L-shaped metal frame around an existing patio column.",
      },
      {
        src: "/projects/01-03.webp",
        title: "Closing in the base",
        text:
          "The wide opening is for the grill and doors. The narrow one beside it takes the drawers.",
        alt: "Partly enclosed outdoor kitchen base with an opening for the grill and storage.",
      },
      {
        src: "/projects/01-07.webp",
        title: "Setting the counter",
        text: "The crew lines up the long section of countertop at the corner.",
        alt: "Workers fitting a speckled countertop beside the patio column.",
      },
      {
        src: "/projects/01-09.webp",
        title: "Grill storage",
        text: "The top drawer sits just below the counter, within reach of the cook.",
        alt: "Stainless grill with a stack of three drawers in the stone-faced base.",
      },
      {
        src: "/projects/01-08.webp",
        title: "Poolside",
        text: "The stone facing wraps around the end nearest the pool deck.",
        alt: "Finished outdoor kitchen with a stainless grill and a stone base beside the pool.",
      },
    ],
  },
];
