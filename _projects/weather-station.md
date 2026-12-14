---
title: Weather Station CAD Model and Presentation
slug: weather-station
section: engineering
hook: A five-person freshman team modeled a 25-part home weather station in Autodesk Inventor. I designed the rain gauge and built the presentation, with 3D models, Morph transitions, assembly animations, and flow simulations. Click through the deck below.
role: Team of 5. Rain gauge CAD and drawings, presentation design
timeframe: Spring 2024
tools: [Autodesk Inventor, Autodesk CFD, PowerPoint, Photoshop]
skills: [Design and CAD, Presentation]
hero: /assets/projects/weather-station/hero.jpg
hero_alt: Rendered Inventor model of the weather station on its pole, with the anemometer, wind vane, solar panel, and rain gauge.
docs_on_request:
  - "Full presentation (.pptx)"
  - "Rain gauge part drawings (PDF)"
featured: false
order: 40
updated: 2026-12-14
published: false
---

{% assign img = '/assets/projects/weather-station/' | relative_url %}
{% assign deck = '/assets/projects/weather-station/deck/' | relative_url %}

<link rel="stylesheet" href="{{ img }}deck.css">
<script defer src="{{ img }}deck.js"></script>

## Overview

This was the term project for ENGR-114 Engineering Graphics and CAD in my first year at Widener. Our team of five took a consumer home weather station and modeled it part by part in Autodesk Inventor: 25 parts, a full assembly, and a dimensioned drawing for each part. Each member owned a set of parts. I owned the rain gauge, which is five parts. I also built the presentation we gave at the end of the term, shown in Figure 1. It ran on the assembly itself, using 3D models inside PowerPoint, Morph transitions, Inventor animations, and two flow simulations.

## The presentation

Figure 1 holds the slides from the deck. Click the slide or use the arrow keys to advance, and use Full screen to present it the way it was shown. Slides 9 to 13 play the animations and simulations that were embedded in the deck.

<figure class="deck" id="ws-deck">
<div class="deck-window">
<div class="win-title"><span class="ppt-icon" aria-hidden="true">P</span><span class="name">Weather Station.pptx &nbsp;|&nbsp; Slide Show</span></div>
<div class="deck-stage" tabindex="0" role="region" aria-roledescription="slide show" aria-label="Weather station presentation. Use the left and right arrow keys to change slides.">
<div class="deck-slide" data-title="Weather Station" data-transition="morph"><img src="{{ deck }}s01.jpg" alt="Title slide: Weather Station, Group 1, with the reference weather station on a prairie road." loading="lazy" width="1600" height="900"><span class="label">Slide 1. Title</span></div>
<div class="deck-slide" data-title="Three Main Sub-Systems" data-transition="morph" data-in="{{ deck }}t02.mp4" data-back="{{ deck }}t02r.mp4"><img src="{{ deck }}s02.jpg" alt="The team's 3D model of the station over a dark storm sky, introducing the three main subsystems." loading="lazy" width="1600" height="900"><span class="label">Slide 2. Three main subsystems</span></div>
<div class="deck-slide" data-title="Wind Speed Gauge" data-transition="morph" data-in="{{ deck }}t03.mp4" data-back="{{ deck }}t03r.mp4"><img src="{{ deck }}s03.jpg" alt="Close-up of the cup anemometer inside a circular cutout, with a description of how it measures wind speed." loading="lazy" width="1600" height="900"><span class="label">Slide 3. Wind speed gauge</span></div>
<div class="deck-slide" data-title="Wind Vane" data-transition="morph" data-in="{{ deck }}t04.mp4" data-back="{{ deck }}t04r.mp4"><img src="{{ deck }}s04.jpg" alt="Close-up of the wind vane in a circular cutout." loading="lazy" width="1600" height="900"><span class="label">Slide 4. Wind vane</span></div>
<div class="deck-slide" data-title="Rain Gauge" data-transition="morph" data-in="{{ deck }}t05.mp4" data-back="{{ deck }}t05r.mp4"><img src="{{ deck }}s05.jpg" alt="Close-up of the rain gauge funnel and body in a circular cutout." loading="lazy" width="1600" height="900"><span class="label">Slide 5. Rain gauge</span></div>
<div class="deck-slide" data-title="Pole Connection" data-transition="morph" data-in="{{ deck }}t06.mp4" data-back="{{ deck }}t06r.mp4"><img src="{{ deck }}s06.jpg" alt="Close-up of the U-bolt pole connection from below." loading="lazy" width="1600" height="900"><span class="label">Slide 6. Pole connection</span></div>
<div class="deck-slide" data-title="Solar Panel" data-transition="morph" data-in="{{ deck }}t07.mp4" data-back="{{ deck }}t07r.mp4"><img src="{{ deck }}s07.jpg" alt="Close-up of the solar panel on the main body." loading="lazy" width="1600" height="900"><span class="label">Slide 7. Solar panel</span></div>
<div class="deck-slide" data-title="Wireless Receiver" data-transition="cut" data-in="{{ deck }}t08.mp4" data-back="{{ deck }}t08r.mp4"><img src="{{ deck }}s08.jpg" alt="Model of the indoor wireless receiver with its display." loading="lazy" width="1600" height="900"><span class="label">Slide 8. Wireless receiver</span></div>
<div class="deck-slide" data-title="Receiver button (animation)" data-transition="push" data-in="{{ deck }}t09.mp4" data-back="{{ deck }}t09r.mp4"><video src="{{ deck }}s09.mp4" poster="{{ deck }}s09.jpg" muted loop playsinline preload="none" width="1280" height="720" aria-label="Animation of the receiver's SET button being pressed."></video><span class="label">Slide 9. Receiver button animation</span></div>
<div class="deck-slide" data-title="Main Animation" data-transition="fade"><video src="{{ deck }}s10.mp4" poster="{{ deck }}s10.jpg" muted loop playsinline preload="none" width="1280" height="720" aria-label="Inventor animation of the full station on its pole with the anemometer and wind vane turning."></video><span class="label">Slide 10. Main animation</span></div>
<div class="deck-slide" data-title="Rain Gauge Internals (animation)" data-transition="fade"><video src="{{ deck }}s11.mp4" poster="{{ deck }}s11.jpg" muted loop playsinline preload="none" width="1280" height="720" aria-label="Exploded animation of the rain gauge: the outer wall turns transparent and lifts away to show the measurement cup and base."></video><span class="label">Slide 11. Rain gauge internals</span></div>
<div class="deck-slide" data-title="Fluid Simulation: wind vane" data-transition="cut"><video src="{{ deck }}s12.mp4" poster="{{ deck }}s12.jpg" muted loop playsinline preload="none" width="1280" height="720" aria-label="Flow simulation with streamlines passing around the wind vane."></video><span class="label">Slide 12. Wind vane flow simulation</span></div>
<div class="deck-slide" data-title="Fluid Simulation: anemometer" data-transition="cut"><video src="{{ deck }}s13.mp4" poster="{{ deck }}s13.jpg" muted loop playsinline preload="none" width="1280" height="720" aria-label="Flow simulation with streamlines passing around the three anemometer cups."></video><span class="label">Slide 13. Anemometer flow simulation</span></div>
<div class="deck-slide" data-title="Rain Gauge Funnel" data-transition="cut"><img src="{{ deck }}s14.jpg" alt="Inventor model of the rain gauge funnel with radial ribs." loading="lazy" width="1600" height="900"><span class="label">Slide 14. Rain gauge funnel</span></div>
<div class="deck-slide" data-title="Rain Gauge Funnel drawing" data-transition="cut"><img src="{{ deck }}s15.jpg" alt="Dimensioned drawing of the rain gauge funnel with top, isometric, and section views." loading="lazy" width="1600" height="900"><span class="label">Slide 15. Funnel drawing</span></div>
<div class="deck-slide" data-title="Rain Gauge Main Base" data-transition="cut"><img src="{{ deck }}s16.jpg" alt="Inventor model of the rain gauge base plate with a ring of holes and three tall posts." loading="lazy" width="1600" height="900"><span class="label">Slide 16. Rain gauge main base</span></div>
<div class="deck-slide" data-title="Rain Gauge Main Base drawing" data-transition="cut"><img src="{{ deck }}s17.jpg" alt="Dimensioned drawing of the rain gauge main base, 5.00 inch diameter." loading="lazy" width="1600" height="900"><span class="label">Slide 17. Main base drawing</span></div>
<div class="deck-slide" data-title="Rain Gauge Cup" data-transition="cut"><img src="{{ deck }}s18.jpg" alt="Inventor model of the rain gauge measurement cup." loading="lazy" width="1600" height="900"><span class="label">Slide 18. Rain gauge cup</span></div>
<div class="deck-slide" data-title="Rain Gauge Cup drawing" data-transition="cut"><img src="{{ deck }}s19.jpg" alt="Dimensioned drawing of the rain gauge measurement cup." loading="lazy" width="1600" height="900"><span class="label">Slide 19. Cup drawing</span></div>
<div class="deck-slide" data-title="Rain Gauge Inner Cup" data-transition="cut"><img src="{{ deck }}s20.jpg" alt="Inventor model of the tipping bucket on its pivot arm." loading="lazy" width="1600" height="900"><span class="label">Slide 20. Rain gauge inner cup</span></div>
<div class="deck-slide" data-title="Rain Gauge Inner Cup drawing" data-transition="cut"><img src="{{ deck }}s21.jpg" alt="Dimensioned drawing of the tipping bucket and its pivot arm." loading="lazy" width="1600" height="900"><span class="label">Slide 21. Inner cup drawing</span></div>
<div class="deck-slide" data-title="Rain Gauge Main Outer Wall" data-transition="cut"><img src="{{ deck }}s22.jpg" alt="Inventor model of the rain gauge outer wall with its mounting arm." loading="lazy" width="1600" height="900"><span class="label">Slide 22. Rain gauge outer wall</span></div>
<div class="deck-slide" data-title="Rain Gauge Main Outer Wall drawing" data-transition="cut"><img src="{{ deck }}s23.jpg" alt="Dimensioned drawing of the rain gauge outer wall." loading="lazy" width="1600" height="900"><span class="label">Slide 23. Outer wall drawing</span></div>
<div class="deck-slide" data-title="Parts list" data-transition="cut"><img src="{{ deck }}s24.jpg" alt="Parts list of 25 numbered parts beside a labeled diagram of the station." loading="lazy" width="1600" height="900"><span class="label">Slide 24. Parts list and diagram</span></div>
</div>
<div class="deck-bar" role="group" aria-label="Slide controls">
<button type="button" data-act="prev">&#9664; Prev</button>
<span class="count" aria-live="polite"></span>
<button type="button" data-act="next">Next &#9654;</button>
<select aria-label="Go to slide"></select>
<button type="button" data-act="full">Full screen</button>
</div>
</div>
<figcaption>Figure 1. The presentation, 24 of its 66 slides. Slides 1 to 13 are the opening sequence as presented. Slides 14 to 23 are my rain gauge parts and drawings. Teammates' part slides and names are left out. Slides and transitions were exported from PowerPoint, so the Morph, Pull, and Push transitions on slides 2 to 9 are PowerPoint's own.</figcaption>
</figure>

## How the deck was built

*3D models and Morph.* I exported the Inventor assembly as glTF models and placed them in PowerPoint as live 3D objects. The slides and transitions in Figure 1 were exported from PowerPoint, so they render exactly as the deck does. Slides 1 to 7 are one continuous camera move. Each slide turns and zooms the same model to a different subsystem, and a circular cutout frames the part being described. PowerPoint's Morph transition animates the model between those positions, so the audience follows one object around the station instead of jumping between screenshots. Slide 8 uses the same approach for the indoor receiver.

*Animations.* I made all three. The main animation on slide 10 is an Inventor Studio render of the final assembly with the anemometer and wind vane turning. Slide 11 comes from an Inventor Presentation storyboard of my rain gauge: the outer wall fades and lifts away to show the measurement cup and base inside. Slide 9 animates a single button press on the receiver.

*Flow simulations.* Slides 12 and 13 show Autodesk CFD runs on the wind vane and the anemometer cups, with streamlines colored by velocity. I ran both to show how the vane and cups sit in the flow. The runs are qualitative, and the page reports no values from them.

*Visual design.* The deck uses one storm-sky background, darkened behind the subsystem slides, with white Raleway and Trade Gothic text. I edited the reference images in Photoshop to remove their backgrounds.

## Rain gauge

The rain gauge has five parts: the funnel, the main base, the measurement cup, the inner cup, and the outer wall (slides 14 to 23). The funnel has radial ribs and feeds the measurement cup. The 5.00 in diameter base carries a ring of holes and three tall posts. The inner cup is a tipping bucket on a pivot arm inside the outer wall. Each tip empties a known volume of water, so counting tips gives rainfall and its rate. Each part has its own drawing with orthographic and isometric views, made with a drawing style I set up for the team so all 25 drawings match.

## Limitations

The model reproduces the external shape of an existing product. The team did not design or size the sensors, electronics, or wiring, and nothing was built or tested. Dimensions were scaled from product photos, so they match the look of the product, not its true sizes. The flow simulations are illustrations, not analysis.

## My role

I modeled the five rain gauge parts and drew their drawings. I set up the team's drawing style. I built the presentation, including the 3D model exports and Morph sequence, the Inventor animations, the CFD runs, and the Photoshop edits. The four other team members each modeled and drew their own set of parts. One took the anemometer cups and the rotation shaft, pin, and base. One took the wind vane and the U-bolt. One took the main body, solar panel, bubble level, UV detector, and radiation shield. One took the pole, bracket, pole connector, and receiver. They are not named here.
