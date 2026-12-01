export default function cloudinaryLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}) {
  if (!src || !src.includes("/upload/")) {
    return src;
  }
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dmdzx9fep";
  const params = [`f_auto`, `c_limit`, `w_${width}`, `q_${quality || "auto"}`];
  const [, assetPath] = src.split("/upload/");
  return `https://res.cloudinary.com/${cloudName}/image/upload/${params.join(",")}/${assetPath}`;
}
