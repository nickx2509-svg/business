import Skeleton from "./Skeleton";
type SkeletonCircleProps = {
  size?: string;
  className?: string;
};

export default function SkeletonCircle({
  size = "w-9 h-9",
  className = "",
}: SkeletonCircleProps) {
  return (
    <Skeleton
      className={`${size} rounded-full shrink-0 ${className}`}
    />
  );
}