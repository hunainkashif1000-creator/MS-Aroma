const fragranceImages = [
  { title: "Roqan", file: "roqan-product.jpeg", series: "The signatures", note: "Warm woods and quiet confidence" },
  { title: "Marj", file: "marj.jpeg", series: "Soft florals", note: "A softer kind of presence" },
  { title: "Janan Sport", file: "janan-sport.jpeg", series: "Fresh rituals", note: "A clean start, any time" },
  { title: "Dior Sauvage", file: "dior-sauvage.jpeg", series: "The signatures", note: "An unmistakable classic" },
  { title: "Bombshell", file: "bombshell.jpeg", series: "Soft florals", note: "Bright, expressive, entirely yours" },
  { title: "Roqan, in its element", file: "roqan-lifestyle.jpeg", series: "Fresh rituals", note: "A moment made memorable" },
];

export const galleryImages = fragranceImages.map((image, idx) => ({
  ...image,
  id: idx + 1,
  src: `/images/${image.file}`,
}));
