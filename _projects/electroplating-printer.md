---
title: In-Situ Electroplating 3D Printer
slug: electroplating-printer
section: engineering
hook: Desktop FDM printer modified to plate copper onto a part while it is still on the bed. A copper anode on the tool head delivers copper sulfate solution to selected areas of conductive PLA, and the printer runs the print, plate, and dry cycle on its own. Best Poster, Engineering A, SURCA 2025.
role: My concept; took over as project lead from the first student, advisor Dr. Babak Eslami
timeframe: Fall 2024 to Sep 2025
skills: [Design and CAD, Manufacturing and fabrication, Modeling and programming]
tools: [Autodesk Inventor, Bambu Lab A1, Arduino]
hero: /assets/projects/electroplating-printer/hero.jpg
hero_video: /assets/projects/electroplating-printer/hero.mp4
hero_alt: Close view of a plating cycle on the printer bed. The copper anode touches a bead of copper sulfate solution on top of a black printed block, with the red and black power leads clipped on.
docs_on_request:
  - "SURCA 2025 poster"
  - "Research presentation deck (July 2025)"
featured: false
order: 3
updated: 2026-12-14
published: false
---

{% assign img = '/assets/projects/electroplating-printer/' | relative_url %}

## Overview

Electroplating a 3D printed part normally happens after the print, with the finished part dipped in a copper sulfate bath. That coats the whole outside and cannot reach the inside of the part. I modified a desktop FDM printer so it can plate copper onto chosen areas of a part while the part is still on the bed. A copper tube on the tool head carries the plating solution and acts as the anode, and the printer's own motion system places it where plating is needed. The process runs without a person stepping in: the printer stops laying plastic while a layer is plated and dried, then resumes on its own. Copper plated between layers produced conductive traces inside printed conductive PLA, and a plated trace powered an LED. The poster on this work won Best Poster in the Engineering A session at the Widener SURCA Symposium 2025 (Figure 1).

<figure>
  <a href="{{ img }}surca-award.jpg"><img src="{{ img }}surca-award.jpg" alt="Boston Blake holding the SURCA Symposium 2025 Engineering A Best Poster certificate next to the electroplating poster on an easel." loading="lazy"></a>
  <figcaption>Figure 1. With the poster and the Best Poster certificate, Engineering A session, SURCA Symposium 2025.</figcaption>
</figure>

## Plating after the print

Electroplating passes a current through a copper sulfate (CuSO<sub>4</sub>) solution between a copper anode and a conductive part, the cathode. Cu<sup>2+</sup> ions leave the solution and deposit on the part as a metal layer. On a printed part this adds electrical conductivity, strength, and a metal finish to the surface. Current practice plates the part after printing by placing it in a bath (Figure 2) [1]–[3]. The bath plates every exposed conductive surface, and nothing inside the part can be reached once the print is finished.

<figure>
  <a href="{{ img }}fig-bath-plating.jpg"><img src="{{ img }}fig-bath-plating.jpg" alt="Printed part hanging in a beaker of blue copper sulfate solution during conventional bath plating." loading="lazy"></a>
  <figcaption>Figure 2. Conventional bath plating of a printed part in copper sulfate solution.</figcaption>
</figure>

## Requirements

Table 1. What the hybrid printer had to do.

| Requirement | Detail |
|---|---|
| Autonomous | Print plastic, plate copper, and dry in one run, with no manual steps and the part kept on the bed |
| Selective plating | Plate only chosen regions of chosen layers |
| Internal plating | Plate a layer, then print over it, so copper ends up inside the part |
| Platform | Stock desktop FDM motion system, Bambu Lab A1 |
| Substrate | Conductive PLA, so the printed part can act as the cathode |

## Tool head anode and solution feed

A copper tube is mounted directly on the printer's tool head next to the hot end (Figure 3). Because it rides on the tool head, the printer's XYZ motion places the tube tip exactly where plating is needed, with the same accuracy it uses to lay down plastic. The tube does two jobs. It carries the plating solution to the part, and as the anode it dissolves into the solution and replenishes the copper ions that plate out. The printed conductive PLA is the cathode, connected through a lead on the bed. A bistable compliant mechanism in the mount holds the tube in a raised position for printing and a lowered position for plating.

<figure>
  <a href="{{ img }}fig-toolhead-cad.png"><img src="{{ img }}fig-toolhead-cad.png" alt="CAD render of the printer tool head with the plating mount and a copper tube pointing down at a part on the bed, marked with a red arrow." loading="lazy"></a>
  <figcaption>Figure 3. CAD of the plating mount on the tool head. The copper tube sits beside the nozzle and is positioned by the printer's motion system.</figcaption>
</figure>

The solution reaches the tube through a hose from a servo-driven syringe pump, and an Arduino controls the pump. A bench DC power supply provides the plating current, set within the range recommended for electroplating printed parts. Figure 4 shows the full bench setup.

<figure>
  <a href="{{ img }}fig-setup.jpg"><img src="{{ img }}fig-setup.jpg" alt="Bambu Lab A1 printer with the plating mount on the tool head, solution hoses, a bench DC power supply, and an Arduino on the bench." loading="lazy"></a>
  <figcaption>Figure 4. Bench setup: Bambu Lab A1 with the plating mount, solution lines, DC power supply, and Arduino.</figcaption>
</figure>

## Choosing where to plate

To plate a region, the printer has to know which layers and which paths in those layers get copper. I wrote a G-code viewer that steps through a sliced print layer by layer and lets me paint the paths to be plated (Figure 5). The selected paths are the ones the anode traces after that layer is printed. The next step for the software is writing those plating moves back into the print file so sample creation is fully automatic.

<figure>
  <a href="{{ img }}fig-gcode-viewer.png"><img src="{{ img }}fig-gcode-viewer.png" alt="Electroplating G-code Viewer window showing a ring-shaped part at layer 65, Z = 13.0 mm, with two arcs of the toolpath painted red as the area to be plated." loading="lazy"></a>
  <figcaption>Figure 5. Electroplating G-code viewer. Layer 65 (Z = 13.0 mm) of a ring part with the areas to be plated painted red.</figcaption>
</figure>

## Key decisions

**Plate on the bed, not in a bath.** Bath plating is simple and proven [1], [3], but it coats the whole part and only after printing. Moving the anode to the part, instead of the part to the bath, lets plating happen between layers and only where it is wanted. The cost is a new tool head, a solution feed, and the job of keeping liquid away from the next layer.

**One tube as both anode and feed.** A separate anode and a separate solution nozzle would need two parts on the tool head and two positions to manage. A single copper tube puts fresh solution and the copper source at the same point, and the tube replenishes copper ions as it plates.

**Hold the plastic, keep the machine working.** The printer cannot lay plastic onto a wet, plating layer. Rather than stop the job for a person to step in, the cycle holds plastic deposition while the layer is plated and dried, then resumes printing on its own. The machine is always doing one of the two jobs, and the part never leaves the bed.

## Results

Plating during printing worked. Figure 6 shows a cycle on a printed block: the solution bead sits between the copper tube and the part while current flows, and the top face is copper colored afterward. The full cycle is the video at the top of this page.

<figure>
  <a href="{{ img }}fig-plating-before-after.jpg"><img src="{{ img }}fig-plating-before-after.jpg" alt="Two photos of the copper tube over a printed block. Left, a green solution bead during plating. Right, a copper-colored top face after plating." loading="lazy"></a>
  <figcaption>Figure 6. During and after plating on a printed conductive PLA block.</figcaption>
</figure>

A macro photo of a finished part shows a copper line sitting between PLA layers (Figure 7). This is the internal plating that a bath cannot produce. To show the copper works as a conductor, I plated a trace into a printed plate and used it to light an LED, first with the trace exposed and then with it covered by further printing (Figure 8). Resistance measurements on plated traces showed that longer plating times gave much better conductivity than the conductive PLA alone.

<figure>
  <a href="{{ img }}fig-copper-layer-macro.jpg"><img src="{{ img }}fig-copper-layer-macro.jpg" alt="Macro photo of black printed layers with a thin bright copper line embedded between two layers." loading="lazy"></a>
  <figcaption>Figure 7. Macro image of a copper layer embedded between PLA layers.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-circuit-exposed.jpg"><img src="{{ img }}fig-circuit-exposed.jpg" alt="Printed plate with an exposed copper trace connected to a lit red LED by red and black wires." loading="lazy"></a>
  <figcaption>Figure 8a. Embedded circuit demonstration, trace exposed. The plated trace carries current to the LED.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-circuit-covered.jpg"><img src="{{ img }}fig-circuit-covered.jpg" alt="Printed plate with the plated trace covered by printed plastic, leaving only two copper contact pads visible." loading="lazy"></a>
  <figcaption>Figure 8b. The same demonstration part with the trace printed over. Only the contact pads remain exposed.</figcaption>
</figure>

## Tensile specimens for bond strength

Conductivity shows the copper is continuous. It does not show how well the copper bonds to the plastic. The planned test series uses ASTM D638 Type I tensile bars with a plated layer at the break point (Figure 9), compared against unplated controls. Figure 10 shows a bar printed up to the plated section.

<figure>
  <a href="{{ img }}fig-dogbone-concept.jpg"><img src="{{ img }}fig-dogbone-concept.jpg" alt="Render of an ASTM D638 Type I tensile bar in red with a thin copper-colored plated layer across the center of the gauge section." loading="lazy"></a>
  <figcaption>Figure 9. Test specimen concept: ASTM D638 Type I bar with a plated layer at the break point.</figcaption>
</figure>

<figure>
  <a href="{{ img }}fig-plated-dogbone.jpg"><img src="{{ img }}fig-plated-dogbone.jpg" alt="Half-printed black tensile bar standing on the printer bed with a copper-plated top face." loading="lazy"></a>
  <figcaption>Figure 10. Tensile bar printed to the plated section, with copper on the top face.</figcaption>
</figure>

## Limitations and next steps

The prototype proves the process on small parts. These steps were planned and not yet done:

- Measure solution flow rate to size the pump.
- Finish the software so plating moves are written into the print file automatically.
- Run the tensile series against unplated controls.
- Tune voltage, plating time, and anode position for copper-to-plastic bond strength.

## My role

The hybrid printer was my idea. Another student in Dr. Babak Eslami's lab built the first version from it in fall 2024, and I took over the project once my schedule allowed. From there I built and ran the setup, wrote the G-code viewer, ran the plating tests and the embedded circuit demonstration, and made and presented the poster. I had a small part in the design of the bistable mount. Dr. Eslami advised the work.

## References

[1] M. F. Kaya, N. Kayataş Demir, B. Hüner, and R. U. Özcan, "Effect of copper coating on the physical and electrochemical properties of conductive PLA filament," *Int. J. 3D Print. Technol. Digit. Ind.*, vol. 3, no. 2, pp. 128–136, 2019.

[2] M. Moradi et al., "Enhancing 3D printing copper-PLA composite fabrication and mechanical properties," 2024.

[3] K. K. Kadari, "Electroplating on 3D printed conductive track," M.S. thesis, Univ. of South Florida, 2017.
