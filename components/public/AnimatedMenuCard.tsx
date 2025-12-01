"use client";

import { motion } from "framer-motion";

import { fadeUp } from "@/lib/animations";

export const AnimatedMenuCard = ({
  children,
  index,
}: {
  children: React.ReactNode;
  index: number;
}) => (
  <motion.div
    variants={fadeUp}
    initial="hidden"
    animate="visible"
    transition={{ delay: index * 0.05 }}
  >
    {children}
  </motion.div>
);

