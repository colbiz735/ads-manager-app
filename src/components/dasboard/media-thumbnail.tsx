import { Film } from "lucide-react";
import { useEffect, useRef } from "react";

export default function MediaThumbnail({ url, type }: { url: string; type: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const onLoaded = () => {
      vid.currentTime = 0.1;
    };
    vid.addEventListener("loadedmetadata", onLoaded);
    return () => vid.removeEventListener("loadedmetadata", onLoaded);
  }, []);

  const containerCls =
    "h-10 w-14 rounded-md overflow-hidden bg-slate-100 shrink-0 flex items-center justify-center";

  if (type === "video") {
    return (
      <div className={containerCls}>
        <video
          ref={videoRef}
          src={url}
          preload="metadata"
          muted
          playsInline
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (type === "image") {
    return (
      <div className={containerCls}>
        <img
          src={url}
          alt="schedule thumbnail"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={containerCls}>
      <Film size={16} className="text-slate-400" />
    </div>
  );
}