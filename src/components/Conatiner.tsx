import type { PropsWithChildren } from "react";

type Props = PropsWithChildren<{ className?: string }>;

export const Container = ({ children, className = "" }: Props) => {
  return (
    <div className={`mx-auto w-full  px-4 sm:px-6 lg:py-6 ${className}`}>
      {children}
    </div>
  );
};
