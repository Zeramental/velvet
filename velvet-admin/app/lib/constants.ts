// Constants for admin console (copied from main app)

export type TagCategory = 'Power' | 'Roleplay' | 'Sensory' | 'Emotional' | 'Identity';

export interface KinkTag {
  id: string;
  label: string;
  category: TagCategory;
}

export const KINK_TAGS: KinkTag[] = [
  // --- POWER DYNAMICS ---
  { id: 'dom', label: 'Dom/Domme', category: 'Power' },
  { id: 'sub', label: 'Sub/Bottom', category: 'Power' },
  { id: 'switch', label: 'Switch', category: 'Power' },
  { id: 'service-top', label: 'Service Top', category: 'Power' },
  { id: 'power-bottom', label: 'Power Bottom', category: 'Power' },
  { id: 'gentle-dom', label: 'Gentle Dom', category: 'Power' },
  { id: 'brat-tamer', label: 'Brat Tamer', category: 'Power' },
  { id: 'strict', label: 'Strict/Stern', category: 'Power' },
  { id: 'degradation', label: 'Degradation', category: 'Power' },
  { id: 'praise', label: 'Praise Kink', category: 'Power' },

  // --- ROLEPLAY & IDENTITY ---
  { id: 'puppy', label: 'Puppy Play', category: 'Roleplay' },
  { id: 'master-mistress', label: 'Master/Mistress', category: 'Roleplay' },
  { id: 'teacher-student', label: 'Teacher/Student', category: 'Roleplay' },
  { id: 'boss-secretary', label: 'Boss/Secretary', category: 'Roleplay' },
  { id: 'deity', label: 'Deity/Worshipper', category: 'Roleplay' },
  { id: 'captor', label: 'Captor/Captive', category: 'Roleplay' },
  { id: 'monster', label: 'Monster/Creature', category: 'Identity' },
  { id: 'sugar', label: 'Sugar Daddy/Mommy', category: 'Roleplay' },
  { id: 'breeding', label: 'Breeding', category: 'Identity' },

  // --- SENSORY & PHYSICAL ---
  { id: 'impact', label: 'Impact Play', category: 'Sensory' },
  { id: 'sensory-dep', label: 'Sensory Deprivation', category: 'Sensory' },
  { id: 'shibari', label: 'Bondage/Shibari', category: 'Sensory' },
  { id: 'edging', label: 'Edging/Denial', category: 'Sensory' },
  { id: 'pain-slut', label: 'Pain Slut', category: 'Sensory' },
  { id: 'temperature', label: 'Temperature Play', category: 'Sensory' },

  // --- EMOTIONAL & CONNECTION ---
  { id: 'aftercare', label: 'Aftercare', category: 'Emotional' },
  { id: 'free-use', label: 'Free Use', category: 'Emotional' },
  { id: 'owner-pet', label: 'Owner/Pet', category: 'Emotional' },
  { id: 'primal', label: 'Primal Play', category: 'Emotional' },
  { id: 'voyeur', label: 'Voyeurism', category: 'Sensory' },
  { id: 'sadist', label: 'Sadist', category: 'Emotional' },
  { id: 'masochist', label: 'Masochist', category: 'Emotional' },
];

export const HAIR_OPTIONS = [
  "Short bob",
  "Long straight",
  "Curly",
  "Wavy",
  "Pixie cut",
  "Shoulder length",
  "Mid-back length",
  "Waist length",
  "Afro",
  "Braided",
  "Dreadlocks",
  "Undercut",
  "Mohawk",
  "Bald",
  "Buzzed",
  "Textured bob",
  "Layered",
  "Bangs",
  "Two-tone",
  "Highlights",
  "Ombre",
  "Silver/White streaks",
  "Jet black",
  "Blonde",
  "Brunette",
  "Red",
  "Auburn",
  "Platinum",
  "Other",
] as const;

export const EYES_OPTIONS = [
  "Brown",
  "Dark brown",
  "Light brown",
  "Hazel",
  "Green",
  "Blue",
  "Light blue",
  "Gray",
  "Amber",
  "Heterochromia",
  "Almond-shaped",
  "Round",
  "Oval",
  "Double-lid",
  "Monolid",
  "Deep-set",
  "Wide-set",
  "Close-set",
  "Other",
] as const;

export const BODY_OPTIONS = [
  "Petite",
  "Slim",
  "Athletic",
  "Curvy",
  "Plus size",
  "Muscular",
  "Tall",
  "Short",
  "Average",
  "Slim-thick",
  "Hourglass",
  "Pear-shaped",
  "Apple-shaped",
  "Rectangle",
  "Voluptuous",
  "Other",
] as const;

export const ETHNICITY_OPTIONS = [
  "Korean",
  "Japanese",
  "Chinese",
  "Vietnamese",
  "Thai",
  "Filipino",
  "Indian",
  "Middle Eastern",
  "Latina",
  "Black",
  "White",
  "Mixed",
  "Other",
] as const;

export const OCCUPATION_OPTIONS = [
  "CEO",
  "Private Equity CEO",
  "Entrepreneur",
  "Doctor",
  "Lawyer",
  "Professor",
  "Artist",
  "Musician",
  "Actor",
  "Model",
  "Designer",
  "Engineer",
  "Scientist",
  "Writer",
  "Journalist",
  "Chef",
  "Pilot",
  "Architect",
  "Therapist",
  "Nurse",
  "Teacher",
  "Student",
  "Retail",
  "Service",
  "Unemployed",
  "Other",
] as const;

export const RELATIONSHIP_OPTIONS = [
  "Dominant",
  "Submissive",
  "Switch",
  "Dominant / Sugar Mommy",
  "Dominant / Sugar Daddy",
  "Submissive / Sugar Baby",
  "Top",
  "Bottom",
  "Versatile",
  "Service Top",
  "Power Bottom",
  "Gentle Dom",
  "Strict",
  "Other",
] as const;
