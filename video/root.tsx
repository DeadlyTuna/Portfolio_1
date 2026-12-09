// Remotion entry for recording the intro: `npm run render:intro`. Not part of the site bundle.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Component as DotFieldDrops } from "./dot-field-drops/dot-field-drops";
import { INTRO_FPS, INTRO_FRAMES, INTRO_LANDSCAPE, INTRO_PORTRAIT, INTRO_PROPS } from "./intro-settings";

function Root() {
  return (
    <>
      <Composition id="IntroLandscape" component={DotFieldDrops} defaultProps={INTRO_PROPS} fps={INTRO_FPS} durationInFrames={INTRO_FRAMES} {...INTRO_LANDSCAPE} />
      <Composition id="IntroPortrait" component={DotFieldDrops} defaultProps={INTRO_PROPS} fps={INTRO_FPS} durationInFrames={INTRO_FRAMES} {...INTRO_PORTRAIT} />
    </>
  );
}

registerRoot(Root);
