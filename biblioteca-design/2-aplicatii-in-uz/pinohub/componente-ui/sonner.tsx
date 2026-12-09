import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      // Notificările top nu mai intră sub notch-ul iPhone (safe-area-inset-top).
      offset={{ top: "max(1rem, env(safe-area-inset-top))", right: "1rem", left: "1rem" }}
      mobileOffset={{ top: "max(1rem, env(safe-area-inset-top))", right: "0.75rem", left: "0.75rem" }}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background/90 group-[.toaster]:backdrop-blur-xl group-[.toaster]:text-foreground group-[.toaster]:border-border/70 group-[.toaster]:shadow-[var(--shadow-pill)] group-[.toaster]:rounded-2xl",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
