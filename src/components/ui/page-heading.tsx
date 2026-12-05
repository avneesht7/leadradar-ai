type PageHeadingProps = {
  title: string;
  description: string;
};

export function PageHeading({ title, description }: PageHeadingProps) {
  return (
    <div>
      <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-[2.125rem]">{title}</h1>
      <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted">{description}</p>
    </div>
  );
}
