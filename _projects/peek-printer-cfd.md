---
title: PEEK Printing Optimization
slug: peek-printer-cfd
section: engineering
hook: Ansys CFX model of a Creatbot PEEK-300 heated chamber, checked against thermocouples within 5 °C, that found the bed zone where PEEK parts warp least. Part of a PEEK processing study with American Additive Manufacturing.
role: Team of five Manufacturing Fellows; I made the IR camera mount and worked on project direction and results analysis
timeframe: "2024 to 2025 [UNCONFIRMED: program dates]"
skills: [Analysis and simulation, Testing and data]
tools: [Ansys CFX, Creatbot PEEK-300, Optris Xi 80, Thermocouples]
hero: /assets/projects/peek-printer-cfd/hero.png
hero_alt: Ansys CFX velocity streamlines of hot air circulating through the enclosure of the Creatbot PEEK-300 printer, colored from 0 to 3 m/s.
docs_on_request:
  - "Manufacturing PA Innovation Program expo poster"
featured: false
order: 2
updated: 2026-12-14
published: false
---

{% assign img = '/assets/projects/peek-printer-cfd/' | relative_url %}

## Overview

PEEK (polyether ether ketone) is a high-temperature thermoplastic with strength close to aluminum, used in aerospace and medical parts. It is hard to print. It needs a hot chamber, and its strength depends on crystallinity, which changes with how the part heats and cools during the print. Through the Manufacturing PA Innovation Program, our lab at Widener worked with American Additive Manufacturing (AAM) to set processing guidelines for printed PEEK on a Creatbot PEEK-300. AAM needed our results to carry over to its own industrial printers. We built Ansys CFX models of the heated chambers of both printers and checked the Widener model against thermocouples, within 5 °C, and an infrared camera. The model showed a hot zone on the build plate. Parts outside it warped more, so we moved parts from the middle of the bed into that zone. The program also tested tensile and flexural strength across nozzle temperature, print speed, and annealing. I was one of five Manufacturing Fellows on the project, with Dr. Babak Eslami as principal investigator.

## Why PEEK warps

PEEK has a high melting point and a high melt viscosity, so the printer runs a 470 °C nozzle, a 170 °C bed, and a heated chamber. As a part cools, uneven temperature across it causes uneven shrinkage, and the part warps. The temperature of the chamber air around each part affects how it cools, and so how much it warps and how much it crystallizes. AAM wanted guidelines it could use with its clients, which meant our results could not depend on one printer.

## Chamber CFD model

We measured the interior of the Creatbot PEEK-300 and built its fluid volume in Ansys. Table 1 lists the boundary conditions used to represent the chamber.

Table 1. CFD boundary conditions for the Creatbot PEEK-300 chamber.

| Boundary | Condition |
|---|---|
| Heated inlet vent | Air at 300 °C, 2 m/s |
| Outlet vent | Ambient pressure |
| Exhaust fan | Holds the chamber below 120 °C |
| Extruder | 470 °C |
| Printing bed | 170 °C |

The velocity streamlines (hero image) show hot air circulating through the full enclosure at up to 3 m/s. The temperature streamlines in Figure 1 range from 328 to 403 K. We modeled AAM's printer with the same method (Figure 2), so hot spots on AAM's machines could be predicted from the model before parts were printed on them.

<figure>
  <a href="{{ img }}fig-temp-streamlines.png"><img src="{{ img }}fig-temp-streamlines.png" alt="Ansys CFX temperature streamlines through the Creatbot PEEK-300 enclosure, colored from 328 to 403 K." loading="lazy"></a>
  <figcaption>Figure 1. Temperature streamlines in the Widener printer chamber, 328 to 403 K.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-aam-streamlines.png"><img src="{{ img }}fig-aam-streamlines.png" alt="Ansys CFX velocity streamlines entering through a labeled inlet and sweeping across the build plate of the AAM printer, then looping below it." loading="lazy"></a>
  <figcaption>Figure 2. Velocity streamlines from the inlet across the build plate of AAM's printer, 0 to 5.4 m/s.</figcaption>
</figure>

The model also gives the temperature across the build plate and on the parts. Figure 3 shows the plate with three tensile bars in place, and Figure 4 shows the temperature on a printed cube.

<figure>
  <a href="{{ img }}fig-bed-temperature.png"><img src="{{ img }}fig-bed-temperature.png" alt="Top-down CFD temperature contour of the build plate, mostly 440 to 470 K, with three tensile bars near the lower middle at about 540 K." loading="lazy"></a>
  <figcaption>Figure 3. Temperature contour across the build plate with three tensile bars in place, 420 to 550 K.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-cube-temperature.png"><img src="{{ img }}fig-cube-temperature.png" alt="CFD temperature contour on the surface of a cube, ranging from about 395 K on one corner to 405 K on the top face." loading="lazy"></a>
  <figcaption>Figure 4. Temperature contour on a printed cube, 395 to 405 K.</figcaption>
</figure>

## Validation

Thermocouples at the chamber inlets and outlets matched the model within 5 °C. We also used an Optris Xi 80 infrared camera to validate the model. I made the cone mount that held the camera.

## Moving parts into the hot zone

The model showed a hot zone on the build plate near the hot air inlet. Parts printed outside it warped more. Before the study, parts were printed in the middle of the bed. We printed 20 mm cubes at five positions, A to E, left to right from the inlet, and measured their height (Figure 5). Position B, in the hot zone, came closest to nominal at 20.032 mm, with the smallest range, 0.254 mm, shared with position C. Position D was the worst at 20.162 mm. Parts now print at position B.

<figure>
  <a href="{{ img }}fig-zheight.svg"><img src="{{ img }}fig-zheight.svg" alt="Plot of mean cube height with one standard deviation error bars at bed positions A to E. Position B is lowest at 20.032 mm and closest to the 20.000 mm nominal line; D is highest at 20.162 mm." loading="lazy"></a>
  <figcaption>Figure 5. Height of 20 mm cubes printed at five bed positions, mean with one standard deviation, with the range of each set. Data from the program poster.</figcaption>
</figure>

We chose to move parts instead of changing the printer. Moving parts needed no hardware change and used the bed zone the model had already found. Changing the chamber temperature or adding baffles are left as future work.

A senior design project running in parallel on the same printer tuned the print settings for dimensional accuracy. Its refined settings brought a 20 mm cube from 19.81 by 19.77 mm to 19.94 by 19.99 mm (Figure 6).

<figure>
  <a href="{{ img }}fig-cubes.jpg"><img src="{{ img }}fig-cubes.jpg" alt="Two PEEK cubes before and after print tuning. Before: X 19.81 mm, Y 19.77 mm. After: X 19.94 mm, Y 19.99 mm." loading="lazy"></a>
  <figcaption>Figure 6. 20 mm PEEK cube before (left) and after (right) print setting refinement.</figcaption>
</figure>

## Strength across print settings and annealing

Tensile and 3-point bend tests measured ultimate tensile strength (UTS) and ultimate flexural strength (UFS). Three nozzle temperatures, 430, 450, and 470 °C, were chosen from an isolated hotend study. Each was printed at 50, 100, and 150% of the tuned print speed (Figure 7). The highest mean UTS came from 470 °C at the 50% speed, about 95 MPa. Slower printing at a high nozzle temperature gave the strongest parts in tension. In bending, the highest mean UFS from print settings alone was about 141 MPa at 470 °C and 150% speed. Several flexural sets scattered widely, with error bars near ±28 MPa at 450 °C and 150% speed.

<figure>
  <a href="{{ img }}fig-print-strength.png"><img src="{{ img }}fig-print-strength.png" alt="Two bar charts of ultimate tensile strength and ultimate flexural strength at nozzle temperatures of 430, 450, and 470 °C, each at 50, 100, and 150 percent print speed." loading="lazy"></a>
  <figcaption>Figure 7. UTS and UFS by nozzle temperature and print speed multiplier.</figcaption>
</figure>

The team's annealing study held printed parts at 330 or 360 °C for 3 to 6 hours to raise crystallinity (Figure 8). Annealing at 330 °C gave the highest flexural strength, about 146 MPa against about 129 MPa for unannealed parts. Tensile strength rose less, from about 84 MPa unannealed to about 90 MPa after annealing at 360 °C.

<figure>
  <a href="{{ img }}fig-anneal-strength.png"><img src="{{ img }}fig-anneal-strength.png" alt="Two bar charts of ultimate tensile strength and ultimate flexural strength for unannealed parts and parts annealed for 3 to 6 hours at 330 and 360 °C." loading="lazy"></a>
  <figcaption>Figure 8. UTS and UFS after annealing at 330 and 360 °C.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-test-setups.jpg"><img src="{{ img }}fig-test-setups.jpg" alt="Left, a PEEK tensile bar in the grips of a test frame. Right, a 3-point bend fixture with a PEEK bar under the loading nose." loading="lazy"></a>
  <figcaption>Figure 9. Tensile (left) and 3-point bend (right) test setups.</figcaption>
</figure>

## Limitations and next steps

Thermocouples checked the model at the inlets and outlets, not across the whole bed. AAM's own test results are not public, and the reduction in failed prints is left off this page until AAM confirms it can be shared. Next steps are changing the chamber temperature and adding baffles.

## My role

The work was shared across five Manufacturing Fellows, and each of us picked up work in every part of the project. My own parts were the cone mount for the infrared camera used to validate the CFD, much of the conceptual work on where the project went next as data came in, and analyzing results into actionable conclusions. A separate senior design project ran the print setting refinement in Figure 6 in parallel. Dr. Babak Eslami led the program.
