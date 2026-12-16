// Fixed breed lists (scope: sirf Cow aur Buffalo)
export const COW_BREEDS = [
  "Sahiwal",
  "Cholistani",
  "Dhani",
  "Friesian",
  "Friesian Cross",
  "Sahiwal Cross",
  "Cholistani Cross",
  "Brahman",
  "Kankrej",
  "Sibbi",
  "Tharparkar",
];

export const BUFFALO_BREEDS = [
  "Nili-Ravi",
  "Kundi",
  "Murrah",
  "Surti",
];

export const ALL_BREEDS = [...COW_BREEDS, ...BUFFALO_BREEDS, "Mixed/Unknown"];

export const SPECIES_OPTIONS = ["cow", "buffalo"];
export const GENDER_OPTIONS = ["female", "male"];
export const GOAL_OPTIONS = [
  { value: "milk", label: "Increase Milk" },
  { value: "breeding", label: "Breeding" },
  { value: "weight", label: "Weight Gain" },
];
