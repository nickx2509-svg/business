import Skeleton from "./Skeleton";
type SkeletonTextProps = {
  width?: string;
  height?: string;
  className?: string;
};

export default function SkeletonText({
  width = "w-24",
  height = "h-3",
  className = "",
}: SkeletonTextProps) {
  return (
    <Skeleton
      className={`${width} ${height} rounded-full ${className}`}
    />
  );
}