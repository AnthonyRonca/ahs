export const projects = [
  {
    room: "kitchen",
    name: "Kitchens",
    title: "A seat for everyone.",
    shots: [
      [
        "original-kitchen",
        "The original kitchen.",
        "From the doorway, the tile ran all the way to a short counter at the edge of the kitchen.",
      ],
      [
        "tile-removal",
        "Up comes the tile.",
        "Stacks of old tile mark the path from the kitchen into the adjoining room. Next came a new floor across both spaces.",
      ],
      [
        "finished-kitchen",
        "Room around the island.",
        "The long side of the island faces the sink. At the far end, there’s a clear path to the range and refrigerator.",
      ],
    ],
  },
  {
    room: "bathroom",
    name: "Bathrooms",
    title: "A bath in natural light.",
    shots: [
      [
        "shower-bench",
        "A seat in the shower.",
        "A tiled bench runs beside the tub. Clear glass lets daylight reach the recessed shelf on the opposite wall.",
      ],
      [
        "bath-vanity",
        "Light around the mirror.",
        "A narrow band of light frames the mirror above the vanity. Small dark inlays break up the pale tile underfoot.",
      ],
    ],
  },
  {
    room: "interior",
    name: "Interiors",
    title: "The grand staircase.",
    shots: [
      [
        "stair-panels",
        "Up the stair wall.",
        "White panels follow the stairs up to the landing. Recessed lights pick out the trim above the dark handrail.",
      ],
      [
        "stair-landing",
        "At the turn.",
        "The wood handrail meets a square post at the landing. Slender black balusters leave a view into the room below.",
      ],
    ],
  },
  {
    room: "outdoor",
    name: "Outdoor kitchens",
    title: "Supper outside.",
    shots: [
      [
        "grill-base",
        "Making space for the grill.",
        "The L-shaped base takes shape beside the pool, with openings for the grill, drawers and access doors.",
      ],
      [
        "grill-finish",
        "Ready to cook.",
        "Stone wraps the finished base. A stack of stainless drawers puts utensils between the grill and the sink.",
      ],
    ],
  },
] as const;

export const services = [
  {
    id: "kitchen",
    name: "Kitchen renovations",
    featured: true,
    x: 25,
    y: 57,
    description:
      "Who’s in the kitchen at dinnertime? We plan the island, storage and appliances around how your family cooks and eats.",
  },
  {
    id: "bathroom",
    name: "Bathroom renovations",
    x: 86,
    y: 41,
    description:
      "Want a bigger shower? We’ll look at what fits with the plumbing you have and what moving it would make possible.",
  },
  {
    id: "interior",
    name: "Interior remodeling",
    x: 66,
    y: 77,
    description:
      "Show us where it feels crowded. A wider doorway or built-in shelves might free up space without taking out a whole wall.",
  },
  {
    id: "outdoor",
    name: "Outdoor kitchens",
    x: 65,
    y: 13,
    description:
      "Where’s the shade at dinnertime? We’ll help you place the grill, prep space and seating so you can cook and catch up.",
  },
] as const;

export const storyboard = [
  [
    "jose",
    "Hi, I’m Jose. Before we talk about finishes, tell me what gets in your way every day.",
  ],
  [
    "original-kitchen",
    "Stand in the doorway and take a photo. Then get a closer shot of the part you’d change.",
  ],
  [
    "island-seating",
    "If you’d like a seat at the island, show me where the chairs would go and how you walk around them.",
  ],
  [
    "finished-kitchen",
    "Photos give us a place to start. I’ll need to see the space in person before I can give you a quote.",
  ],
] as const;

export const stories = [
  {
    place: "Summerlin",
    quote:
      "Jose talked us out of replacing the cabinets. We put that money toward the island, and now we eat there every night.",
    project: "kitchen",
    label: "Explore this kitchen",
  },
  {
    place: "Spring Valley",
    quote:
      "We used to take turns at the sink. Now we can both get ready at the same time, and I finally have a drawer of my own.",
    project: "bathroom",
    label: "Explore this bathroom",
  },
  {
    place: "Henderson",
    quote:
      "I used to make six trips through the back door just to get dinner on the grill. Now I can stay outside with everybody.",
    project: "outdoor",
    label: "Explore this outdoor kitchen",
  },
] as const;
