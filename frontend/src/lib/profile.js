export const PROFESSION_OPTIONS = [
  { value: "student", label: "Student" },
  { value: "working_professional", label: "Working professional" },
  { value: "freelancer", label: "Freelancer" },
  { value: "business_owner", label: "Business owner" },
  { value: "other", label: "Something else" },
];

export const SOURCE_LABELS = {
  instagram: "Instagram",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  twitter: "X / Twitter",
  friend: "Friend or colleague",
  google: "Google search",
  email: "Email",
  other: "Other",
};

export const ageFrom = (dob) => {
  const b = new Date(dob);
  const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  const m = t.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && t.getDate() < b.getDate())) age--;
  return age;
};

// Center-crops to a square and shrinks the photo so it stays small in the DB.
export const resizeImage = (file, size = 256) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const min = Math.min(img.width, img.height);
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        canvas
          .getContext("2d")
          .drawImage(
            img,
            (img.width - min) / 2,
            (img.height - min) / 2,
            min,
            min,
            0,
            0,
            size,
            size,
          );
        resolve(canvas.toDataURL("image/jpeg", 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
