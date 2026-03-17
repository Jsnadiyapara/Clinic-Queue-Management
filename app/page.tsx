"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated, getRoleRedirect } from "./lib/auth";
import Loader from "../components/Loader";
import { getUser } from "./lib/auth";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      const user = getUser();
      if (user) {
        router.replace(getRoleRedirect(user.role));
      }
    }
  }, [router]);

  return <Loader text="Loading..." fullScreen />;
}
