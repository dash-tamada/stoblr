"use client";

import type { ComponentProps } from "react";
import { tellRobot, type Cue } from "@/robot/signal";

/** A link the robot notices when you reach for it. */
export function CueLink({ cue = "look", ...rest }: ComponentProps<"a"> & { cue?: Cue }) {
  return <a {...rest} onPointerEnter={() => tellRobot(cue)} onFocus={() => tellRobot(cue)} />;
}
