import React from "react";
type Props = {
  name: string;
};
function DayHeader({ name }: Props) {
  return (
    <div className="text-foreground text-4xl flex items-center justify-center">
      Hello {name}, here is your day!
    </div>
  );
}

export default DayHeader;
