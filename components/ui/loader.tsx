import { cn } from "@/lib/utils";

// Slim progress bar on route changes (replaces the old full-screen curtain).
const Loader = ({ loading }: { loading: boolean }) => {
  return (
    <div
      role="progressbar"
      aria-label="Loading"
      aria-hidden={!loading}
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] overflow-hidden opacity-0 transition-opacity duration-300",
        loading && "opacity-100"
      )}
    >
      {loading && (
        <div
          className="bg-lime h-full w-full"
          style={{ animation: "progress 1.1s cubic-bezier(0.16,1,0.3,1) infinite" }}
        />
      )}
    </div>
  );
};
export default Loader;
