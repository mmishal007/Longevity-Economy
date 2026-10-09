import { useEffect, useState } from "react";
import { CircleUserRound } from "lucide-react";

export default function MySpaceNavIcon({ imageUrl, size }: {
  imageUrl?: string | null;
  size: "desktop" | "mobile";
}) {
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => setImageFailed(false), [imageUrl]);

  if (imageUrl && !imageFailed) {
    return <img src={imageUrl} alt="" aria-hidden="true"
      className="h-5 w-5 rounded-full object-cover"
      data-testid={`img-my-space-profile-${size}`}
      onError={() => setImageFailed(true)} />;
  }
  return <CircleUserRound className={size === "mobile" ? "h-5 w-5" : "h-4 w-4"} aria-hidden="true" />;
}
