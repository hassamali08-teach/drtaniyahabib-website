"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Menu, Phone } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { MotionPress } from "@/components/motion/motion-press";
import { LogoMark } from "@/components/logo-mark";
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
import { mainNav, siteConfig } from "@/lib/site-config";
import { serviceCategories } from "@/lib/data/services";
import { cn } from "@/lib/utils";

/** Nav label with an animated underline that draws in on hover. */
function AnimatedNavLabel({ children }: { children: React.ReactNode }) {
  return (
    <motion.span initial="rest" whileHover="hover" className="relative inline-flex">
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

export function SiteHeader() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-heading text-lg font-semibold tracking-tight text-foreground"
        >
          <LogoMark className="size-8 text-sm" />
          Dr. Taniya Habib
        </Link>

        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink render={<Link href="/" />}>
                <AnimatedNavLabel>Home</AnimatedNavLabel>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuTrigger>Services</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[520px] grid-cols-2 gap-1 p-2">
                  {serviceCategories.map((category) => (
                    <li key={category.slug}>
                      <NavigationMenuLink
                        render={
                          <Link
                            href={`/services/${category.slug}`}
                            className="block rounded-md p-3 hover:bg-accent hover:text-accent-foreground"
                          />
                        }
                      >
                        <div className="text-sm font-medium">{category.name}</div>
                        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                          {category.tagline}
                        </p>
                      </NavigationMenuLink>
                    </li>
                  ))}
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
                    <AnimatedNavLabel>{item.title}</AnimatedNavLabel>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={siteConfig.phoneHref}
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <Phone className="size-4" aria-hidden="true" />
            {siteConfig.phone}
          </a>
          <MotionPress>
            <Button
              className="cursor-pointer rounded-full px-5"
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
                      className="rounded-md px-3 py-2.5 text-base font-medium text-foreground hover:bg-accent hover:text-accent-foreground"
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
                {serviceCategories.map((category) => (
                  <SheetClose
                    key={category.slug}
                    nativeButton={false}
                    render={
                      <Link
                        href={`/services/${category.slug}`}
                        className={cn(
                          "block rounded-md px-3 py-2 text-sm text-foreground/90 hover:bg-accent hover:text-accent-foreground"
                        )}
                      />
                    }
                  >
                    {category.name}
                  </SheetClose>
                ))}
              </div>

              <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4">
                <a
                  href={siteConfig.phoneHref}
                  className="flex items-center gap-2 text-sm font-medium text-foreground"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  {siteConfig.phone}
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
    </header>
  );
}
