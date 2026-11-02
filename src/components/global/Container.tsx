import { cn } from "@/lib/utils";
import React, { ReactNode } from "react";

interface Props {
  className?: string;
  children: ReactNode;
  style?: React.CSSProperties;
}

const Container: React.FC<Props> = ({
  className = "",
  children,
  style,
  ...props
}) => {
  return (
    <div
      {...props}
      style={style}
      className={cn("max-w-338 mx-auto px-4", className)}
    >
      {children}
    </div>
  );
};

export default Container;
