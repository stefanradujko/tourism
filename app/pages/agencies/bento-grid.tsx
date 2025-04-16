import { cn } from "@/app/lib/utils";

export const BentoGrid = ({
    className,
    onClick,
    children,
}: {
    className?: string;
    onClick: () => void;
    children?: React.ReactNode;
}) => {
    return (
        <div
            onClick={onClick}
            className={cn(
                "grid md:auto-rows-[18rem] grid-cols-2 sm:grid-cols-3 gap-4 max-w-7xl mx-auto ",
                className
            )}
        >
            {children}
        </div>
    );
};

export const BentoGridItem = ({
    className,
    onClick,
    title,
    description,
    header,
}: {
    children?: React.ReactNode;
    className?: string;
    onClick: () => void;
    title?: string | React.ReactNode;
    description?: string | React.ReactNode;
    header?: React.ReactNode;
}) => {
    return (
        <div
            onClick={onClick}
            className={cn(
                "row-span-1 rounded-xl group/bento hover:shadow-xl transition duration-200 shadow-input dark:shadow-none p-4 dark:bg-black dark:border-white/[0.2] bg-white border border-transparent justify-between flex flex-col space-y-3",
                className
            )}
        >
            {header}
            <div className="group-hover/bento:translate-x-2 transition duration-200">
                <div className="font-sans font-bold text-neutral-700 dark:text-neutral-200 mt-1 mb-2 text-lg">
                    {title}
                </div>
                <div className="font-sans font-normal text-neutral-600 text-xs dark:text-neutral-300">
                    {description}
                </div>
            </div>
        </div>
    );
};
