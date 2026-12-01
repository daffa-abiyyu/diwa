import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
  className?: string;
  titleTag?: "h1" | "h2";
  titleClassName?: string;
  descriptionClassName?: string;
};

export function PageHeader({
  title,
  description,
  eyebrow,
  action,
  className = "",
  titleTag = "h1",
  titleClassName = "mt-1 text-2xl font-extrabold tracking-tight",
  descriptionClassName = "mt-1 text-sm text-muted-foreground",
}: PageHeaderProps) {
  const Title = titleTag;

  return (
    <div className={`mb-5 flex flex-wrap items-center justify-between gap-3 ${className}`.trim()}>
      <div className="min-w-0">
        {eyebrow ? (
          <p className="dashboard-eyebrow">{eyebrow}</p>
        ) : null}
        <Title className={titleClassName}>{title}</Title>
        {description ? (
          <p className={descriptionClassName}>{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
