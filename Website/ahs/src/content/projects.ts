export const projects = [
  {
    room: "kitchen",
    name: "Kitchens",
    area: "Summerlin",
    title: "A seat for everyone.",
    shots: [
      [
        "before",
        "The starting point.",
        "The old island held a cutting board. There was nowhere for the kids to pull up a stool.",
      ],
      [
        "hardware",
        "Within easy reach.",
        "Deep drawers keep pans close to the stove. The brass pulls leave enough clearance for a good grip, even with a dish towel in hand.",
      ],
      [
        "family",
        "Dinner at the island.",
        "Four seats on one side, a clear stretch of counter on the other. Whoever’s cooking can join the conversation.",
      ],
    ],
  },
  {
    room: "bathroom",
    name: "Bathrooms",
    area: "Spring Valley",
    title: "Room for two.",
    shots: [
      [
        "bathroom pw-left",
        "A place for every bottle.",
        "A shelf set into the shower wall frees up floor space. Glass lets the morning light reach the rest of the room.",
      ],
      [
        "bathroom pw-right",
        "A clear counter.",
        "Wide drawers give each person a place for the things they use every morning. The counter stays clear.",
      ],
    ],
  },
  {
    room: "interior",
    name: "Interiors",
    area: "The Lakes",
    title: "By the fire.",
    shots: [
      [
        "interior pw-right",
        "Built around the books.",
        "Shelves fill the recess on each side of the fireplace. Closed cabinets below keep the extra blankets handy.",
      ],
      [
        "interior pw-middle",
        "A quieter evening.",
        "A low hearth runs the width of the fireplace, leaving a clear view of the fire from the sofa.",
      ],
    ],
  },
  {
    room: "outdoor",
    name: "Outdoor kitchens",
    area: "Henderson",
    title: "Supper outside.",
    shots: [
      [
        "outdoor pw-left",
        "A landing spot.",
        "The cook can set a platter beside the grill while lifting food off the grate. No extra table to carry outside.",
      ],
      [
        "outdoor pw-middle",
        "The cleanup.",
        "A run of stone around the grill wipes clean. The doors below put cooking tools close at hand.",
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
    "build",
    "Hi, I’m Jose. Before we talk about finishes, tell me what gets in your way every day.",
  ],
  [
    "before",
    "Stand in the doorway and take a photo. Then get a closer shot of the part you’d change.",
  ],
  ["hardware", "If the cabinets are solid and the layout works, I’ll tell you what I’d keep."],
  [
    "cook",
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
