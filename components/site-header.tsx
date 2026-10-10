"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, Phone } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { MotionPress } from "@/components/motion/motion-press";
import { LogoMark } from "@/components/logo-mark";
import { AccountLink } from "@/components/account/account-link";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { mainNav } from "@/lib/site-config";
import { getCategoryIcon } from "@/lib/data/category-meta";
import { cn } from "@/lib/utils";
import type { PublicServiceCategory } from "@/lib/db/queries";

/** Nav label with an animated underline — always shown for the active
 * page, drawn in on hover for the rest. */
function AnimatedNavLabel({
  children,
  active,
}: {
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <motion.span
      initial="rest"
      animate={active ? "hover" : "rest"}
      whileHover="hover"
      className={cn(
        "relative inline-flex",
        active ? "text-primary" : undefined
      )}
    >
      {children}
      <motion.span
        variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        style={{ originX: 0 }}
        className="absolute -bottom-0.5 left-0 h-0.5 w-full rounded-full bg-primary"
      />
    </motion.span>
  );
}

function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > threshold);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

export type SiteHeaderProps = {
  serviceCategories: PublicServiceCategory[];
  phone: string;
  phoneHref: string;
};

export function SiteHeader({ serviceCategories, phone, phoneHref }: SiteHeaderProps) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();
  const scrolled = useScrolled();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <motion.header
      animate={{
        height: scrolled ? 60 : 72,
        boxShadow: scrolled
          ? "0 4px 20px -4px rgb(0 0 0 / 0.08)"
          : "0 0 0 0 rgb(0 0 0 / 0)",
      }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "sticky top-0 z-50 w-full border-b backdrop-blur transition-colors duration-300",
        scrolled
          ? "border-border/80 bg-background/95"
          : "border-transparent bg-background/85"
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-heading text-lg font-semibold tracking-tight text-foreground"
        >
          <motion.span
            animate={{ scale: scrolled ? 0.9 : 1 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <LogoMark className="size-8 text-sm" />
          </motion.span>
          Dr. Taniya Habib
        </Link>

        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink render={<Link href="/" />}>
                <AnimatedNavLabel active={isActive("/")}>Home</AnimatedNavLabel>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger>
                <AnimatedNavLabel active={isActive("/services")}>
                  Services
                </AnimatedNavLabel>
              </NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[560px] grid-cols-2 gap-1 p-2">
                  {serviceCategories.map((category) => {
                    const Icon = getCategoryIcon(category.slug);
                    return (
                      <li key={category.slug}>
                        <NavigationMenuLink
                          render={
                            <Link
                              href={`/services/${category.slug}`}
                              className="flex items-start gap-3 rounded-md p-3 hover:bg-accent hover:text-accent-foreground"
                            />
                          }
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent">
                            <Icon className="size-4 text-accent-foreground" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="text-sm font-medium">{category.name}</span>
                            <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                              {category.tagline}
                            </p>
                          </span>
                        </NavigationMenuLink>
                      </li>
                    );
                  })}
                  <li className="col-span-2">
                    <NavigationMenuLink
                      render={
                        <Link
                          href="/services"
                          className="block rounded-md p-3 text-sm font-medium text-primary hover:bg-accent"
                        />
                      }
                    >
                      View all services →
                    </NavigationMenuLink>
                  </li>
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            {mainNav
              .filter((item) => item.title !== "Home" && item.title !== "Services")
              .map((item) => (
                <NavigationMenuItem key={item.href}>
                  <NavigationMenuLink render={<Link href={item.href} />}>
                    <AnimatedNavLabel active={isActive(item.href)}>
                      {item.title}
                    </AnimatedNavLabel>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="hidden items-center gap-4 lg:flex">
          <AccountLink />
          <a
            href={phoneHref}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <Phone className="size-4" aria-hidden="true" />
            {phone}
          </a>
          <MotionPress>
            <Button
              className={cn(
                "cursor-pointer rounded-full",
                isActive("/appointment") && "ring-2 ring-primary/30"
              )}
              nativeButton={false}
              render={<Link href="/appointment" />}
            >
              Book Appointment
            </Button>
          </MotionPress>
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="cursor-pointer lg:hidden"
                aria-label="Open menu"
              />
            }
          >
            <motion.span
              animate={{ rotate: open ? 90 : 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="inline-flex"
            >
              <Menu className="size-5" aria-hidden="true" />
            </motion.span>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[360px]">
            <SheetHeader>
              <SheetTitle className="text-left font-heading">
                Dr. Taniya Habib
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4 pb-6">
              {mainNav.map((item) => (
                <SheetClose
                  key={item.href}
                  nativeButton={false}
                  render={
                    <Link
                      href={item.href}
                      className={cn(
                        "rounded-md px-3 py-2.5 text-base font-medium hover:bg-accent hover:text-accent-foreground",
                        isActive(item.href)
                          ? "bg-accent text-primary"
                          : "text-foreground"
                      )}
                    />
                  }
                >
                  {item.title}
                </SheetClose>
              ))}

              <div className="mt-2 border-t border-border pt-2">
                <p className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Browse by category
                </p>
                {serviceCategories.map((category) => {
                  const Icon = getCategoryIcon(category.slug);
                  return (
                    <SheetClose
                      key={category.slug}
                      nativeButton={false}
                      render={
                        <Link
                          href={`/services/${category.slug}`}
                          className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-foreground/90 hover:bg-accent hover:text-accent-foreground"
                        />
                      }
                    >
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                      {category.name}
                    </SheetClose>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
                <AccountLink className="text-foreground" />
                <a
                  href={phoneHref}
                  className="flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {phone}
                </a>
                <SheetClose
                  nativeButton={false}
                  render={
                    <Link
                      href="/appointment"
                      className={cn(buttonVariants(), "cursor-pointer rounded-full")}
                    />
                  }
                >
                  Book Appointment
                </SheetClose>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </motion.header>
  );
}
